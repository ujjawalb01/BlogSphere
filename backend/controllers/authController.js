import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import OtpChallenge from "../models/OtpChallenge.js";
import { sendOTPEmail } from "../services/emailService.js";
import {
  generateOTP,
  hashOTP,
  generateResetToken,
  hashToken,
  safeCompare,
} from "../utils/security.js";

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 30 * 1000;

const issueOTP = async (email) => {
  const purpose = "forgot-password";
  const otp = generateOTP();
  const now = Date.now();
  await OtpChallenge.findOneAndUpdate(
    { email, purpose },
    { $set: {
      otpHash: hashOTP(otp),
      expiresAt: new Date(now + OTP_TTL_MS),
      resendAfter: new Date(now + OTP_RESEND_DELAY_MS),
      attempts: 0,
      verifiedAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  try {
    await sendOTPEmail(email, otp, purpose);
  } catch (error) {
    await OtpChallenge.deleteOne({ email, purpose, otpHash: hashOTP(otp) });
    throw error;
  }
};

const sendEmailFailure = (res, error) => {
  const missingConfig = error.code === "EMAIL_CONFIG_MISSING";
  return res.status(503).json({
    message: missingConfig
      ? "Verification email is temporarily unavailable. Please try again later."
      : "We couldn’t send your verification code. Please try again shortly.",
  });
};

const createSessionToken = (user) => jwt.sign(
  { id: user._id, tokenVersion: user.tokenVersion },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

// ===============================
// REGISTER
// ===============================
const register = async (req, res) => {
  const { name, username, email, password } = req.body || {};
  if (![name, username, email, password].every(value => typeof value === "string" && value.trim())) {
    return res.status(400).json({ message: "All fields are required." });
  }
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  try {
    // The unique email and username indexes guard concurrent signups.
    const user = await User.create({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: address,
      password: await bcrypt.hash(password, 10),
    });
    return loginResponse(res, user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email or username already in use." });
    }
    console.error("Registration failed", error.name);
    return res.status(500).json({ message: "Could not create your account." });
  }
};

const login = async (req, res) => {
  try {
    const {
      email,
      password
    } = req.body;

    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const identifier = email.trim().toLowerCase();
    const user = await User.findOne({ email: identifier }) ||
      await User.findOne({ username: identifier.replace(/^@/, "") });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    return loginResponse(res, user);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error"
    });
  }
};

// ===============================
// FORGOT PASSWORD
// ===============================
const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await issueOTP(email);
    return res.json({ success: true, message: "Verification code sent to your email" });
  } catch (error) {
    console.error(error);
    if (error.code === "EMAIL_CONFIG_MISSING" || error.code === "EMAIL_DELIVERY_FAILED") {
      return sendEmailFailure(res, error);
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ===============================
// RESET PASSWORD
// ===============================
const resetPassword = async (req, res) => {
  try {
    const { password, resetToken } = req.body;
    if (!password || !resetToken) {
      return res.status(400).json({ success: false, message: "Password and reset token are required" });
    }

    const challenge = await OtpChallenge.findOne({
      purpose: "forgot-password",
      resetTokenHash: hashToken(resetToken),
      verifiedAt: { $ne: null },
      resetTokenExpiresAt: { $gt: new Date() },
    });
    if (!challenge) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
    }

    const user = await User.findOne({ email: challenge.email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.password = await bcrypt.hash(password, 10);
    user.tokenVersion += 1;
    await user.save();
    await OtpChallenge.deleteOne({ _id: challenge._id });

    return res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const resendOTP = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (req.body.purpose !== "forgot-password") {
      return res.status(400).json({ message: "Only password reset codes can be resent." });
    }
    const purpose = "forgot-password";
    if (!await User.exists({ email })) {
      return res.status(404).json({ message: "User not found" });
    }
    const previous = await OtpChallenge.findOne({ email, purpose });
    if (previous && previous.resendAfter > Date.now()) {
      return res.status(429).json({ message: "Please wait before requesting another code" });
    }
    await issueOTP(email);
    return res.json({ success: true, message: "Verification code sent" });
  } catch (error) {
    console.error(error);
    if (error.code === "EMAIL_CONFIG_MISSING" || error.code === "EMAIL_DELIVERY_FAILED") {
      return sendEmailFailure(res, error);
    }
    return res.status(500).json({ message: "Server error" });
  }
};

const verifyResetOTP = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const otp = String(req.body.otp || "");
    const challenge = await OtpChallenge.findOne({ email, purpose: "forgot-password" });
    if (!challenge || challenge.expiresAt <= Date.now() || challenge.attempts >= 5) {
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }
    if (!safeCompare(challenge.otpHash, hashOTP(otp))) {
      challenge.attempts += 1;
      await challenge.save();
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }
    const resetToken = generateResetToken();
    challenge.verifiedAt = new Date();
    challenge.resetTokenHash = hashToken(resetToken);
    challenge.resetTokenExpiresAt = new Date(Date.now() + OTP_TTL_MS);
    await challenge.save();
    return res.json({ success: true, resetToken });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  return res.json({ success: true, message: "Logged out" });
};

export {
  register,
  resendOTP,
  login,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  logout,
};

function loginResponse(res, user) {
  const { _id: id, name, username, email, avatar, following } = user;
  return res.json({
    user: { id, name, username, email, avatar, following },
    token: createSessionToken(user),
  });
}
