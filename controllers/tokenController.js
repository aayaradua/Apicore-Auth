import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";
import { userModel } from "../models/userModel.js";
import logger from "../utilis/logger.js";


const privateKeys = fs.readFileSync(path.join("keys", "private.key"), "utf8");
const publicKeys = fs.readFileSync(path.join("keys", "public.key"), "utf8");

export const refreshTokenHandler = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
        return res.status(400).json({ error: "No refresh token found" });
    }

    try {
        const decoded = jwt.verify(refreshToken, publicKey, { algorithms: ["RS256"] });
        const tokenRecord = await tokenModel.findOne({ jti: decoded.jti });

        if (!tokenRecord) {
            return res.status(403).json({ error: "Refresh token not found" });
        }

        if (tokenRecord.isUsed) {
            return res.status(403).json({ error: "Token already used" });
        }

        if (
            tokenRecord.ip !== req.ip ||
            tokenRecord.userAgent !== req.headers["user-agent"] ||
            tokenRecord.fingerprint !== req.headers["x-client-fingerprint"]
        ) {
            return res.status(400).json({ error: "Fingerprint mismatch" });
        }

        tokenRecord.isUsed = true;
        tokenRecord.usedAt = new Date();
        await tokenRecord.save();

        const newJti = uuidv4();
        const accessToken = jwt.sign({ userId: decoded.userId, role: decoded.role }, privateKey, {
            expiresIn: "15m",
            algorithm: "RS256"
        });

        const newRefreshToken = jwt.sign({ userId: decoded.userId, role: decoded.role, jti: newJti }, privateKey, {
            expiresIn: "7d",
            algorithm: "RS256"
        });

        await tokenModel.create({
            userId: decoded.userId,
            role: decoded.role,
            jti: newJti,
            fingerprint: req.headers["x-client-fingerprint"],
            ip: req.ip,
            userAgent: req.headers["user-agent"],
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            path: "/",
            maxAge: 15 * 60 * 1000
        });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({ message: "Token rotated successfully" });
    } catch (err) {
        res.status(500).json({ error: "Internal server error" });
    }
};
