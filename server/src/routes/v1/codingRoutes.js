import { Router } from 'express';
import {
  getProblemDetail,
  getProblems,
  getProblemSubmissions,
  runCode,
  submitCode,
} from '../../controllers/codingController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';
import { executeCodeValidator } from '../../validators/codingValidator.js';

const router = Router();

router.use(protect, authorize('student', 'admin'));

router.get('/problems', getProblems);
router.get('/problems/:slug', getProblemDetail);
router.post('/problems/:slug/run', executeCodeValidator, validateRequest, runCode);
router.post('/problems/:slug/submit', executeCodeValidator, validateRequest, submitCode);
router.get('/problems/:slug/submissions', getProblemSubmissions);

export default router;
