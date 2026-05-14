import express from "express";
import { getMe, googleAuth, googleCallback, login, register, resendVerification, verifyEmail } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validateLogin, validateRegister } from "../validators/auth.validator.js";

const router = express.Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.get("/me", protect, getMe);
router.post("/resend-verification", protect, resendVerification);
router.get("/verify-email/:token", verifyEmail);

export default router;
