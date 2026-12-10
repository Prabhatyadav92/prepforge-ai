import { Router } from 'express';
import { body } from 'express-validator';
import { analyzeResumeController } from '../../controllers/resumeController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';

const router = Router();
router.use(protect, authorize('student', 'admin'));

router.post(
  '/analyze',
  [
    body('resumeText')
      .trim()
      .isLength({ min: 40, max: 20000 })
      .withMessage('Paste at least 40 characters of resume text to analyze'),
    body('jobDescription').optional().isString().isLength({ max: 10000 }),
    body('targetRole').optional().isString(),
  ],
  validateRequest,
  analyzeResumeController
);

export default router;
