import express from "express"
import { registerValidator, loginValidator } from "../validators/userValidators.js";
import { registerUser, loginUser, logoutUser } from "../controllers/authControllers.js";
import { registerLimiter, LoginLimiter } from "../middlewares/rateLimit.js";
import { emailHandler } from "../controllers/authController.js";

const router = expres.Router();

router.post("/register", registerValidator, registerLimiter, registerUser);
router.post("/login", loginValidator, LoginLimiter, loginUser);
router.post("/logout", logoutUser);
router.post("/verify-email", emailHandler);

export default router;