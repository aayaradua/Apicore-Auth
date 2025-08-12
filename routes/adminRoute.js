import express from "express";
import verifyToken from "../middlewares/userAuth.js"
import checkrole from "../middlewares/checkrole.js"

const router = express.Router();

router.post("admin-panel", verifyToken, checkrole("admin"), async (req, res) => {} );

export default router;