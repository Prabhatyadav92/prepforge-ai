import { body } from 'express-validator';
import { EXPERIENCE_LEVELS, TARGET_ROLES } from '../models/User.js';

export const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('collegeName')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('College name cannot exceed 120 characters'),
  body('graduationYear')
    .optional()
    .isInt({ min: 2015, max: 2035 })
    .withMessage('Graduation year must be between 2015 and 2035'),
  body('targetRole')
    .optional()
    .isIn(TARGET_ROLES)
    .withMessage('Invalid target role'),
  body('experienceLevel')
    .optional()
    .isIn(EXPERIENCE_LEVELS)
    .withMessage('Invalid experience level'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Bio cannot exceed 400 characters'),
  body('skills')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Skills must be an array of at most 20 items'),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6, max: 64 })
    .withMessage('New password must be at least 6 characters'),
];

export const updateDailyTargetsValidator = [
  body('questionsTarget').optional().isInt({ min: 1, max: 100 }),
  body('codingTarget').optional().isInt({ min: 1, max: 20 }),
  body('revisionTarget').optional().isInt({ min: 1, max: 20 }),
  body('interviewTarget').optional().isInt({ min: 0, max: 5 }),
];
