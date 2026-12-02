import { User } from "../models/user.model.js";
import { Message } from "../models/message.model.js";

async function getMe(req, res) {
    console.log(req.user)
    const userId = req.user?._id;

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized request" });
    }

    try {
        const [user, messages] = await Promise.all([
            User.findById(userId).select("fullName email shareToken isAcceptingMessages createdAt"),
            Message.find({ recipient: userId, isDeleted: { $ne: true } }).sort({ createdAt: -1 }),
        ]);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                isAcceptingMessages: user.isAcceptingMessages,
                shareLink: `${process.env.COMMON_URL}/u1/${user.shareToken}`,
                createdAt: user.createdAt,
            },
            messages,
        });
    } catch (error) {
        console.error("Get me error:", error);
        return res.status(500).json({ message: "Unable to retrieve account data" });
    }
}

export { getMe };