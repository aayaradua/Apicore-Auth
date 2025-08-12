import express from "express"
import { registerValidator, loginValidator } from "../validators/userValidator.js";
import { registerUser, loginUser, logoutUser } from "../controllers/authController.js";
import { registerLimiter, LoginLimiter } from "../middlewares/rateLimit.js";
import { emailHandler } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", registerValidator, registerLimiter, registerUser);
router.post("/login", loginValidator, LoginLimiter, loginUser);
router.post("/logout", logoutUser);
router.post("/verify-email", emailHandler);

export default router;