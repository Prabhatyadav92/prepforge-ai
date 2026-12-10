import { body, param } from 'express-validator';

export const generateQuizValidator = [
  body('mode')
    .isIn(['practice', 'placement-mock'])
    .withMessage('Mode must be practice or placement-mock'),
  body('scope')
    .isIn(['topic', 'subject', 'random', 'placement-pack'])
    .withMessage('Invalid quiz scope'),
  body('questionCount')
    .isIn([10, 20, 30, 50])
    .withMessage('Question count must be 10, 20, 30, or 50'),
  body('difficulty')
    .optional()
    .isIn(['All', 'Easy', 'Medium', 'Hard'])
    .withMessage('Invalid difficulty filter'),
  body('subjectId')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid subjectId'),
  body('topicId')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid topicId'),
];

export const attemptIdValidator = [
  param('attemptId').isMongoId().withMessage('Invalid attemptId'),
];

export const saveProgressValidator = [
  param('attemptId').isMongoId().withMessage('Invalid attemptId'),
  body('answers').optional().isArray(),
  body('markedForReview').optional().isArray(),
];

export const checkPracticeValidator = [
  param('attemptId').isMongoId().withMessage('Invalid attemptId'),
  body('questionId').isMongoId().withMessage('Valid questionId is required'),
  body('selectedOptions')
    .isArray({ min: 1 })
    .withMessage('Select at least one option to check'),
];
