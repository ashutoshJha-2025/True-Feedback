import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import crypto from "crypto";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    passwordHash: {
        type: String,
        required: true,
        select: false,
    },
    shareToken: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    isAcceptingMessages: {
        type: Boolean,
        default: true
    },
    refreshToken: {
        type: String,
        default: null,
        select: false,
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
}, { timestamps: true })

userSchema.pre('save', async function () {
    if (!this.isModified('passwordHash')) return
    this.passwordHash = await bcrypt.hash(this.passwordHash, 10)
})

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.passwordHash)
}

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        { id: this._id },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY, }
    )
}

userSchema.methods.hashToken = function (token) {
    return crypto.createHash("sha256").update(token).digest("hex");
};

userSchema.methods.isRefreshTokenCorrect = function (token) {
    return this.hashToken(token) === this.refreshToken;
};

const User = mongoose.model('User', userSchema)
export { User }