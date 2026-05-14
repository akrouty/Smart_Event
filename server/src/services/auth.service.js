import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";
import User from "../models/User.js";
import crypto from "crypto";
import env from "../config/env.js";
import { sendVerificationEmail } from "./email.service.js";

const sanitizeUser = (user) => {
  if (!user) return null;
  const rawUser = typeof user.toObject === "function" ? user.toObject() : user;
  const { password, emailVerificationToken, emailVerificationExpires, ...safeUser } = rawUser;
  return safeUser;
};

const assignVerificationToken = (user) => {
  const raw = crypto.randomBytes(32).toString("hex");
  user.emailVerificationToken = crypto.createHash("sha256").update(raw).digest("hex");
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return raw;
};

export const registerUser = async (payload) => {
  const { name, email, password, role } = payload || {};
  const registrationRole = role || "user";

  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required");
  }

  if (!["user", "organizer"].includes(registrationRole)) {
    throw new ApiError(400, "Invalid registration role");
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, "Email already exists");
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: registrationRole,
    provider: "local",
    isEmailVerified: false,
  });

  const verificationToken = assignVerificationToken(user);
  await user.save();
  await sendVerificationEmail(user, verificationToken);

  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    token,
  };
};

export const verifyEmail = async (token) => {
  const hashedToken = crypto.createHash("sha256").update(token || "").digest("hex");
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: new Date() },
  }).select("+emailVerificationToken +emailVerificationExpires");

  if (!user) {
    throw new ApiError(400, "Verification link is invalid or expired");
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = "";
  user.emailVerificationExpires = undefined;
  await user.save();

  return sanitizeUser(user);
};

export const resendVerification = async (userId) => {
  const user = await User.findById(userId).select("+emailVerificationToken +emailVerificationExpires");
  if (!user) throw new ApiError(404, "User not found");
  if (user.isEmailVerified) return sanitizeUser(user);

  const verificationToken = assignVerificationToken(user);
  await user.save();
  await sendVerificationEmail(user, verificationToken);
  return sanitizeUser(user);
};

export const getGoogleAuthUrl = () => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw new ApiError(503, "Google sign-in is not configured");
  }

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  url.searchParams.set("redirect_uri", env.GOOGLE_CALLBACK_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
};

export const handleGoogleCallback = async (code) => {
  if (!code) throw new ApiError(400, "Google authorization code is required");

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: env.GOOGLE_CALLBACK_URL,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) throw new ApiError(401, "Google authentication failed");
  const tokenData = await tokenResponse.json();

  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!profileResponse.ok) throw new ApiError(401, "Unable to fetch Google profile");
  const profile = await profileResponse.json();

  const email = profile.email?.toLowerCase()?.trim();
  if (!email) throw new ApiError(400, "Google account email is required");

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: profile.name || email,
      email,
      avatar: profile.picture || "",
      googleId: profile.sub || "",
      provider: "google",
      isEmailVerified: true,
      role: "user",
    });
  } else {
    user.googleId = user.googleId || profile.sub || "";
    user.avatar = user.avatar || profile.picture || "";
    user.isEmailVerified = true;
    await user.save();
  }

  return { user: sanitizeUser(user), token: generateToken(user) };
};

export const loginUser = async (payload) => {
  const { email, password } = payload || {};

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  if (!user || !user.password || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid credentials");
  }

  if (user.status === "blocked") {
    throw new ApiError(403, "Account is blocked");
  }

  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    token,
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return sanitizeUser(user);
};
