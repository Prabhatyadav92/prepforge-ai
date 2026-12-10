import { Router } from 'express';
import { getOverview, updateDailyTargets } from '../../controllers/dashboardController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';
import { updateDailyTargetsValidator } from '../../validators/userValidator.js';

const router = Router();

router.use(protect, authorize('student', 'admin'));
router.get('/overview', getOverview);
router.patch(
  '/daily-targets',
  updateDailyTargetsValidator,
  validateRequest,
  updateDailyTargets
);

export default router;
