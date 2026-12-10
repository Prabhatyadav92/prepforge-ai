import { Router } from 'express';
import { changePassword, updateProfile } from '../../controllers/userController.js';
import { protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';
import {
  changePasswordValidator,
  updateProfileValidator,
} from '../../validators/userValidator.js';

const router = Router();

router.use(protect);
router.patch('/profile', updateProfileValidator, validateRequest, updateProfile);
router.patch('/change-password', changePasswordValidator, validateRequest, changePassword);

export default router;
