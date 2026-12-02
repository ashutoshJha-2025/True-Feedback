import mongoose from "mongoose";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js"

async function addMessage(req, res) {
    const { link, content } = req.body ?? {};

    if (typeof link !== "string" || !link.trim()) {
        return res.status(400).json({ message: "A valid profile link is required" });
    }

    if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ message: "Message content is required" });
    }

    const trimmedContent = content.trim();
    if (trimmedContent.length > 1000) {
        return res.status(400).json({ message: "Message must be 1000 characters or fewer" });
    }

    let token;
    try {
        const normalizedLink = /^https?:\/\//i.test(link.trim())
            ? link.trim()
            : `https://${link.trim()}`;
        const url = new URL(normalizedLink);
        const pathSegments = url.pathname.split("/").filter(Boolean);
        const sharePathIndex = pathSegments.indexOf("u1");
        token = sharePathIndex >= 0 ? pathSegments[sharePathIndex + 1] : undefined;
    } catch (error) {
        return res.status(400).json({ message: "Profile link is invalid" });
    }

    if (!token) {
        return res.status(400).json({ message: "Profile link does not contain a token" });
    }

    try {
        const user = await User.findOne({ shareToken: token, isDeleted: false });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.isAcceptingMessages) {
            return res.status(403).json({ message: "This user is not accepting messages" });
        }

        await Message.create({
            recipient: user._id,
            content: trimmedContent,
        });

        return res.status(201).json({ message: "Message delivered successfully" });
    } catch (error) {
        console.error("Add message error:", error);
        return res.status(500).json({ message: "Unable to deliver message" });
    }
}

const toggleAcceptMessages = async (req, res) => {
    try {
        const { isAcceptingMessages } = req.body;

        if (typeof isAcceptingMessages !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isAcceptingMessages must be true or false",
            });
        }

        // req.user is assumed to be set by your auth middleware
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { isAcceptingMessages },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            message: isAcceptingMessages
                ? "You are now accepting messages"
                : "You have stopped accepting messages",
            isAcceptingMessages: user.isAcceptingMessages,
        });
    } catch (error) {
        console.error("toggleAcceptMessages error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const deleteMessage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid message id" });
        }

        // The filter on `recipient` makes sure users can't delete someone else's message
        const message = await Message.findOneAndUpdate(
            { _id: id, recipient: req.user._id, isDeleted: false },
            { isDeleted: true },
            { new: true }
        );

        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Message not found or already deleted",
            });
        }

        return res.status(200).json({ success: true, message: "Message deleted successfully" });
    } catch (error) {
        console.error("deleteMessage error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export { addMessage, toggleAcceptMessages, deleteMessage };