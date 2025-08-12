import express from "express";
import jwt from "jsonwebtoken";
import verifyToken from "../middlewares/userAuth.js";

const router = express.Router();

router.post("/profile", verifyToken, async (req, res) => {});

export default router;