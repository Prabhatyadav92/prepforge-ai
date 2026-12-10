import { Router } from 'express';
import { getLeaderboard } from '../../controllers/leaderboardController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';

const router = Router();
router.use(protect, authorize('student', 'admin'));
router.get('/', getLeaderboard);

export default router;
