import { Router } from 'express';
import { body } from 'express-validator';
import {
  bookmarkTopic,
  checkTopicMcq,
  completeTopic,
  getBookmarks,
  getQABank,
  getSubjects,
  getSubjectTopics,
  getTopicByIdOrSlug,
  searchCatalog,
} from '../../controllers/learningController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';
import { validateRequest } from '../../middlewares/validateMiddleware.js';

const router = Router();

router.use(protect, authorize('student', 'admin'));

router.get('/subjects', getSubjects);
router.get('/subjects/:slug/topics', getSubjectTopics);
router.get('/questions/bank', getQABank);

router.get('/topics/bookmarks', getBookmarks);
router.get('/topics/search', searchCatalog);
router.get('/topics/:idOrSlug', getTopicByIdOrSlug);
router.post('/topics/:id/complete', completeTopic);
router.post('/topics/:id/bookmark', bookmarkTopic);
router.post(
  '/topics/:id/check-mcq',
  [
    body('questionId').isMongoId().withMessage('Valid questionId is required'),
    body('selectedOptions')
      .isArray({ min: 1 })
      .withMessage('Select at least one option'),
  ],
  validateRequest,
  checkTopicMcq
);

export default router;
