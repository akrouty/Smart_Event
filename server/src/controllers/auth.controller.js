import asyncHandler from "../utils/asyncHandler.js";
import * as authService from "../services/auth.service.js";

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);

  res.status(201).json({
    success: true,
    message: "Account created. Please verify your email.",
    data: { user },
    token,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { user },
    token,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);

  res.status(200).json({
    success: true,
    message: "Current user fetched successfully",
    data: { user },
  });
});

export const me = getMe;

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmail(req.params.token);
  res.status(200).json({
    success: true,
    message: "Email verified successfully",
    data: { user },
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const user = await authService.resendVerification(req.user._id);
  res.status(200).json({
    success: true,
    message: user.isEmailVerified ? "Email already verified" : "Verification email sent",
    data: { user },
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  res.redirect(authService.getGoogleAuthUrl());
});

export const googleCallback = asyncHandler(async (req, res) => {
  const { user, token } = await authService.handleGoogleCallback(req.query.code);
  const dashboardPath = `/${user.role || "user"}/dashboard`;
  res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/auth/google/callback?token=${token}&redirect=${encodeURIComponent(dashboardPath)}`);
});
