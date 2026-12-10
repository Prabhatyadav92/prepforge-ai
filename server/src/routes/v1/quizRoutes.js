import { Router } from 'express';
import {
  checkPracticeAnswer,
  generateQuiz,
  getAttempt,
  getAttemptHistory,
  getBuilderMeta,
  saveProgress,
  startAttempt,
  submitQuizAttempt,
} from '../../controllers/quizController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';
import {
  attemptIdValidator,
  checkPracticeValidator,
  generateQuizValidator,
  saveProgressValidator,
} from '../../validators/quizValidator.js';

const router = Router();

router.use(protect, authorize('student', 'admin'));

router.get('/meta', getBuilderMeta);
router.post('/generate', generateQuizValidator, validateRequest, generateQuiz);
router.get('/attempts', getAttemptHistory);
router.post('/:quizId/attempts', startAttempt);
router.get('/attempts/:attemptId', attemptIdValidator, validateRequest, getAttempt);
router.patch(
  '/attempts/:attemptId/progress',
  saveProgressValidator,
  validateRequest,
  saveProgress
);
router.post(
  '/attempts/:attemptId/check',
  checkPracticeValidator,
  validateRequest,
  checkPracticeAnswer
);
router.post(
  '/attempts/:attemptId/submit',
  attemptIdValidator,
  validateRequest,
  submitQuizAttempt
);

export default router;
