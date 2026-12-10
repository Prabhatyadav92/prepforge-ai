import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import learningRoutes from './learningRoutes.js';
import quizRoutes from './quizRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import codingRoutes from './codingRoutes.js';
import adminRoutes from './adminRoutes.js';
import leaderboardRoutes from './leaderboardRoutes.js';
import resumeRoutes from './resumeRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'PrepForge AI API',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/quizzes', quizRoutes);
router.use('/interviews', interviewRoutes);
router.use('/coding', codingRoutes);
router.use('/admin', adminRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/resume', resumeRoutes);
router.use('/', learningRoutes);

export default router;
