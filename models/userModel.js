import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: {
         type: String, 
         required: true, 
         unique: true, 
         lowercase: true, 
         trim: true, 
         index: true 
    },
    password: {
        type: String, 
        required: true, 
        minlength: 8, 
        select: false 
    },
    role: { 
        type: String, 
        enum: ["user", "admin", "moderator"], 
        default: "user" 
    },
    isVerified: { 
        type: Boolean, 
        default: false 
    },
    verificationToken: { 
        type: String 
    },
    verificationTokenExpiresAt: {
        type: Date 
    },
    verifiedAt: { 
        type: Date 
    },
    createdAt: {
        type: Date, 
        default: Date.now 
    }
});

export const userModel = mongoose.model("user", userSchema);
  