import { nanoid } from "nanoid";
import mongoose from "mongoose";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";

const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 2 * 24 * 60 * 60 * 1000,
};

async function registerUser(req, res) {
    const { fullName, email, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ message: "fullName, email and password are required" });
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

        const refreshToken = newUser.generateRefreshToken();
        newUser.refreshToken = newUser.hashToken(refreshToken);
        await newUser.save({ validateBeforeSave: false });

        res.cookie("TF-refreshToken", refreshToken, cookieOptions);

        return res.status(201).json({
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

        const refreshToken = user.generateRefreshToken();
        user.refreshToken = user.hashToken(refreshToken);
        await user.save({ validateBeforeSave: false });

        res.cookie("TF-refreshToken", refreshToken, cookieOptions);

        return res.status(200).json({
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

    const { maxAge, ...clearOpts } = cookieOptions;
    res.clearCookie("TF-refreshToken", clearOpts);

    return res.status(200).json({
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

        res.clearCookie("TF-refreshToken", {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
        });

        return res.status(200).json({ message: "Account deleted successfully" });
    } catch (error) {
        console.error("Delete account error:", error);
        return res.status(500).json({ message: "Unable to delete account" });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
}

export { deleteAccount, loginUser, registerUser, logoutUser };