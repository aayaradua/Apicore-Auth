import mongoose from "mongoose";

const tokenSchema = new mongoose.Schema({
    jti: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    role: {
        type: String,
        enum: ["user", "admin", "moderator"],
        required: true
    },
    ip: {
        type: String, 
        required: true 
    },
    userAgent: { 
        type: String, 
        required: true 
    },
    fingerprint: { 
        type: String, 
        required: true 
    },
    isUsed: { 
        type: Boolean, 
        default: false 
    },
    usedAt: { 
        type: Date 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    expiresAt: { 
        type: Date, 
        required: true, 
        index: { expires: 0 } 
    }
});

export const tokenModel = mongoose.model("Token", tokenSchema);
