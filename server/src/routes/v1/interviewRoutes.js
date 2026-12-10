import { Router } from 'express';
import {
  endSession,
  getSessionById,
  getSessions,
  respondToSession,
  startSession,
} from '../../controllers/interviewController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';
import {
  respondValidator,
  sessionIdValidator,
  startSessionValidator,
} from '../../validators/interviewValidator.js';

const router = Router();

router.use(protect, authorize('student', 'admin'));

router.get('/sessions', getSessions);
router.post('/sessions', startSessionValidator, validateRequest, startSession);
router.get('/sessions/:id', sessionIdValidator, validateRequest, getSessionById);
router.post('/sessions/:id/respond', respondValidator, validateRequest, respondToSession);
router.post('/sessions/:id/end', sessionIdValidator, validateRequest, endSession);

export default router;
