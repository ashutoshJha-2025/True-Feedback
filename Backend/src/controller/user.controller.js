import { nanoid } from "nanoid";
import mongoose from "mongoose";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken"

const isProd = process.env.NODE_ENV === "production";
const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
};

const generateAccessAndRefreshTokens = async (userId) => {
    const user = await User.findById(userId)
    if (!user) {
        throw new Error("User not found while generating tokens")
    }

    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })

    return { accessToken, refreshToken }
}

async function registerUser(req, res) {
    const { fullName, email, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
        return res.status(409).json({ message: "User with the same email already exists" });
    }

    try {
        const newUser = await User.create({
            fullName,
            email,
            passwordHash: password,
            shareToken: nanoid(10),
        });

        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(newUser._id)

        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json({
                message: "User registered successfully",
                user: {
                    id: newUser._id,
                    fullName: newUser.fullName,
                    email: newUser.email,
                    isAcceptingMessages: newUser.isAcceptingMessages,
                    shareLink: `${process.env.COMMON_URL}/u1/${newUser.shareToken}`,
                    createdAt: newUser.createdAt,
                },
            });
    } catch (error) {
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || {})[0];
            if (field === "email") {
                return res.status(409).json({ message: "User with the same email already exists" });
            }
            return res.status(500).json({ message: "Please try again" }); // shareToken collision
        }
        console.error("Register error:", error);
        return res.status(500).json({ message: "Something went wrong" });
    }
}

async function loginUser(req, res) {
    const { email, password } = req.body;

    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
        return res.status(400).json({ message: "email and password are required" });
    }

    try {
        const user = await User.findOne({
            email: email.toLowerCase().trim(),
            isDeleted: { $ne: true },
        }).select("+passwordHash");

        if (!user) {
            return res.status(401).json({ message: "Invalid email" });
        }
        if (!(await user.isPasswordCorrect(password))) {
            return res.status(401).json({ message: "Incorrect password" });
        }

        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json({
                message: "User logged in successfully",
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    isAcceptingMessages: user.isAcceptingMessages,
                    shareLink: `${process.env.COMMON_URL}/u1/${user.shareToken}`,
                    createdAt: user.createdAt,
                },
            });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Something went wrong" });
    }
}

async function logoutUser(req, res) {
    const user = req.user;

    if (user) {
        user.refreshToken = null;
        await user.save({ validateBeforeSave: false });
    }

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json({
            message: 'Logged out successfully'
        });
}

async function deleteAccount(req, res) {
    const userId = req.user?._id;

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized request" });
    }

    let session;
    try {
        session = await mongoose.startSession();
        let accountDeleted = false;

        await session.withTransaction(async () => {
            const user = await User.findById(userId).session(session);
            if (!user) {
                return;
            }

            await Message.deleteMany({ recipient: userId }, { session });
            const result = await User.deleteOne({ _id: userId }, { session });
            accountDeleted = result.deletedCount === 1;
        });

        if (!accountDeleted) {
            return res.status(404).json({ message: "User account not found" });
        }

        return res
            .status(200)
            .clearCookie("accessToken", cookieOptions)
            .clearCookie("refreshToken", cookieOptions)
            .json({ message: "Account deleted successfully" });
    } catch (error) {
        console.error("Delete account error:", error);
        return res.status(500).json({ message: "Unable to delete account" });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
}

async function refreshAccessToken(req, res) {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken

    if (!incomingRefreshToken) {
        return res.status(401).json({
            code: "REFRESH_TOKEN_MISSING",
            message: "Refresh token is required"
        })
    }

    let decodedToken
    try {
        decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    } catch (error) {
        const isExpired = error instanceof jwt.TokenExpiredError
        return res
            .status(401)
            .clearCookie("accessToken", cookieOptions)
            .clearCookie("refreshToken", cookieOptions)
            .json({
                code: isExpired ? "REFRESH_TOKEN_EXPIRED" : "INVALID_REFRESH_TOKEN",
                message: isExpired ? "Refresh token has expired" : "Invalid refresh token"
            })
    }

    try {
        const user = await User.findById(decodedToken?._id).select("+refreshToken")

        if (!user || user.isDeleted || incomingRefreshToken !== user.refreshToken) {
            return res
                .status(401)
                .clearCookie("accessToken", cookieOptions)
                .clearCookie("refreshToken", cookieOptions)
                .json({
                    code: "INVALID_REFRESH_TOKEN",
                    message: "Refresh token is invalid or has already been used"
                })
        }

        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json({ message: "Access token refreshed" })
    } catch (error) {
        console.error("Refresh token error:", error)
        return res.status(500).json({
            message: "Unable to refresh access token"
        })
    }
}

export { deleteAccount, loginUser, registerUser, logoutUser, refreshAccessToken };