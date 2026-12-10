import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
} from '../../controllers/authController.js';
import { protect } from '../../middlewares/authMiddleware.js';
import { authLimiter } from '../../middlewares/rateLimitMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';
import {
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
} from '../../validators/authValidator.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, validateRequest, register);
router.post('/login', authLimiter, loginValidator, validateRequest, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post(
  '/forgot-password',
  authLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPassword
);
router.post(
  '/reset-password/:token',
  authLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPassword
);

export default router;
