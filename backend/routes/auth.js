
import express from "express";

import {
  register,
  resendOTP,
  login,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  logout,
} from "../controllers/authController.js";

const router = express.Router();

// Registration
router.post("/register", register);

// Login and logout
router.post("/login", login);
router.post("/logout", logout);

// Password recovery
router.post("/resend-otp", resendOTP);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);

export default router;
