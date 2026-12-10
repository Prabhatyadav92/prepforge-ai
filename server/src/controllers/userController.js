import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../services/progressService.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'fullName',
    'collegeName',
    'graduationYear',
    'targetRole',
    'experienceLevel',
    'bio',
    'skills',
    'avatarUrl',
  ];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  await logActivity({
    userId: user._id,
    type: 'PROFILE_UPDATED',
    title: 'Updated profile preferences',
    description: `Target role: ${user.targetRole}`,
    points: 5,
  });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: {
      user: user.toSafeJSON(),
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});
