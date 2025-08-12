import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import { userModel } from "../models/userModel.js";
import { tokenModel } from "../models/tokenModel.js";
import logger from "../utilis/logger.js";
import sendEmail from "../utilis/sendEmail.js";
import path from "path";
import fs from "fs";

const privateKeys = fs.readFileSync(path.join("keys", "private.key"), "utf8");
const publicKeys = fs.readFileSync(path.join("keys", "public.key"), "utf8");

export const registerUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        logger.error("Validation failed");
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { email, username, password } = req.body;

        if (await userModel.findOne({ email })) {
            return res.status(400).json({ message: "Email already exists" });
        }
        if (await userModel.findOne({ username })) {
            return res.status(400).json({ message: "Username already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const rawToken = crypto.randomBytes(49).toString("hex");
        const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

        const newUser = await userModel.create({
            email,
            username,
            password: hashedPassword,
            verificationToken: hashedToken,
            verificationTokenExpiresAt: Date.now() + 15 * 60 * 1000, // 15 mins
            isVerified: false
        });

        const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${rawToken}&email=${email}`;
        const html = `Click to verify: <a href="${verificationUrl}">${verificationUrl}</a>`;

        try {
            await sendEmail({ to: email, subject: "Verify your email", html });
        } catch (err) {
            await userModel.deleteOne({ _id: newUser._id });
            logger.error(`Email send failed: ${err.message}`);
            return res.status(500).json({ error: "Failed to send verification email" });
        }

        logger.info("User registered successfully");
        res.status(201).json({ message: "Registration successful, check your email" });
    } catch (err) {
        logger.error(`Registration error: ${err.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const loginUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { email, password, fingerprint } = req.body;
        const user = await userModel.findOne({ email }).select("+password");

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const jti = uuidv4();

        const accessToken = jwt.sign({ userId: user._id, role: user.role }, privateKey, {
            expiresIn: "15m",
            algorithm: "RS256"
        });

        const refreshToken = jwt.sign({ userId: user._id, role: user.role, jti }, privateKey, {
            expiresIn: "7d",
            algorithm: "RS256"
        });

        await tokenModel.create({
            userId: user._id,
            jti,
            role: user.role,
            fingerprint,
            ip: req.ip,
            userAgent: req.headers["user-agent"],
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            path: "/",
            maxAge: 15 * 60 * 1000
        });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({ message: "Login successful" });
    } catch (err) {
        logger.error(`Login error: ${err.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const emailHandler = async (req, res) => {
    const { email, token } = req.query;
    if (!email || !token) {
        return res.status(400).json({ error: "Invalid credentials" });
    }

    try {
        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await userModel.findOne({
            email,
            verificationToken: hashedToken,
            verificationTokenExpiresAt: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ error: "Invalid or expired token" });
        }

        user.isVerified = true;
        user.verifiedAt = new Date();
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        await user.save();

        res.status(200).json({ message: "Email verified successfully" });
    } catch (err) {
        res.status(500).json({ error: "Internal server error" });
    }
};

export const logoutUser = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
        return res.status(400).json({ error: "No refresh token found" });
    }

    try {
        const decoded = jwt.verify(refreshToken, publicKey, { algorithms: ["RS256"] });
        await tokenModel.deleteOne({ jti: decoded.jti });

        res.clearCookie("accessToken", { httpOnly: true, sameSite: "Strict", secure: process.env.NODE_ENV === "production" });
        res.clearCookie("refreshToken", { httpOnly: true, sameSite: "Strict", secure: process.env.NODE_ENV === "production" });

        res.status(200).json({ message: "Logged out successfully" });
    } catch (err) {
        res.status(500).json({ error: "Internal server error" });
    }
};