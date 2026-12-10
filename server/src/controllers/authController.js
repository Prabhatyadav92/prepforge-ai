import crypto from 'crypto';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';
import env from '../config/env.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import { ensureTodayGoal, ensureUserProgress } from '../services/progressService.js';

export const register = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    password,
    collegeName,
    graduationYear,
    targetRole,
    experienceLevel,
  } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    fullName,
    email,
    passwordHash: password,
    role: 'student',
    collegeName,
    graduationYear,
    targetRole,
    experienceLevel,
    lastLoginAt: new Date(),
  });

  await Promise.all([ensureUserProgress(user._id), ensureTodayGoal(user._id)]);

  const token = signToken({ id: user._id, role: user.role });

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await Promise.all([ensureUserProgress(user._id), ensureTodayGoal(user._id)]);

  const token = signToken({ id: user._id, role: user.role });

  res.json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: req.user.toSafeJSON(),
    },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  }

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;
  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    fullName: user.fullName,
    resetUrl,
  });

  return res.json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
    ...(env.nodeEnv === 'development' && mailResult.previewUrl
      ? { devResetPreview: mailResult.previewUrl }
      : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.passwordHash = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const authToken = signToken({ id: user._id, role: user.role });

  res.json({
    success: true,
    message: 'Password reset successful.',
    data: {
      token: authToken,
      user: user.toSafeJSON(),
    },
  });
});
