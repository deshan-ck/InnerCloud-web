import { Router } from "express";
import {
  getUserInfo,
  login,
  logout,
  setUserImage,
  setUserInfo,
  signup,
  verifyEmail,
  resendVerificationEmail,
  sendOTP,
  verifyOTP,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  getPublicUserProfile,
} from "../controllers/AuthControllers.js";
import { verifyToken } from "../middlewares/RoleMiddleware.js";
import multer from "multer";

const authRoutes = Router();
const upload = multer({ dest: "uploads/profiles/" });

// Registration & Login
authRoutes.post("/signup", signup);
authRoutes.post("/login", login);
authRoutes.post("/logout", logout);

// Email Verification
authRoutes.post("/verify-email", verifyEmail);
authRoutes.post("/resend-verification", resendVerificationEmail);

// OTP Verification
authRoutes.post("/send-otp", sendOTP);
authRoutes.post("/verify-otp", verifyOTP);

// Password Reset
authRoutes.post("/forgot-password", forgotPassword);
authRoutes.post("/verify-reset-token", verifyResetToken);
authRoutes.post("/reset-password", resetPassword);

// User Profile (Protected Routes)
authRoutes.post("/get-user-info", verifyToken, getUserInfo);
authRoutes.post("/set-user-info", verifyToken, setUserInfo);
authRoutes.post(
  "/set-user-image",
  verifyToken,
  upload.single("images"),
  setUserImage
);
authRoutes.get("/profile/:userId", verifyToken, getPublicUserProfile);

export default authRoutes;
