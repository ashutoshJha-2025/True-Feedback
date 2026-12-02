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

export { addMessage };