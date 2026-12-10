import { body, param } from 'express-validator';
import { INTERVIEW_CATEGORIES } from '../models/InterviewSession.js';

export const startSessionValidator = [
  body('category')
    .isIn(INTERVIEW_CATEGORIES)
    .withMessage(`Category must be one of: ${INTERVIEW_CATEGORIES.join(', ')}`),
  body('difficulty')
    .optional()
    .isIn(['Easy', 'Medium', 'Hard'])
    .withMessage('Difficulty must be Easy, Medium, or Hard'),
  body('durationMinutes')
    .optional()
    .isInt({ min: 5, max: 60 })
    .withMessage('Duration must be between 5 and 60 minutes'),
];

export const sessionIdValidator = [
  param('id').isMongoId().withMessage('Invalid interview session ID'),
];

export const respondValidator = [
  param('id').isMongoId().withMessage('Invalid interview session ID'),
  body('answer')
    .trim()
    .isLength({ min: 3, max: 5000 })
    .withMessage('Please provide a meaningful response (at least 3 characters)'),
  body('inputMode')
    .optional()
    .isIn(['text', 'voice'])
    .withMessage('inputMode must be text or voice'),
  body('responseTimeSeconds').optional().isInt({ min: 0, max: 3600 }),
];
