import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },
        isDeleted: {
            type: Boolean,
            default: false
        },
    },
    { timestamps: true }
);

messageSchema.index({ recipient: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);
export { Message }