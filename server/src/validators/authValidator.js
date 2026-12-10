import { body, param } from 'express-validator';
import { EXPERIENCE_LEVELS, TARGET_ROLES } from '../models/User.js';

export const registerValidator = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6, max: 64 })
    .withMessage('Password must be at least 6 characters'),
  body('collegeName')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('College name is required'),
  body('graduationYear')
    .isInt({ min: 2015, max: 2035 })
    .withMessage('Graduation year must be between 2015 and 2035'),
  body('targetRole')
    .isIn(TARGET_ROLES)
    .withMessage(`Target role must be one of: ${TARGET_ROLES.join(', ')}`),
  body('experienceLevel')
    .isIn(EXPERIENCE_LEVELS)
    .withMessage(`Experience level must be one of: ${EXPERIENCE_LEVELS.join(', ')}`),
];

export const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
];

export const resetPasswordValidator = [
  param('token').isLength({ min: 20 }).withMessage('Invalid reset token'),
  body('password')
    .isLength({ min: 6, max: 64 })
    .withMessage('Password must be at least 6 characters'),
];
