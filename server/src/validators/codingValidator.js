import { body, param } from 'express-validator';

export const executeCodeValidator = [
  param('slug').notEmpty().withMessage('Problem slug is required'),
  body('language')
    .isIn(['javascript', 'python'])
    .withMessage('Language must be javascript or python'),
  body('code')
    .isString()
    .isLength({ min: 5, max: 50000 })
    .withMessage('Code must be between 5 and 50,000 characters'),
];
