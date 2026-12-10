import { Router } from 'express';
import {
  getCodingProblemsAdmin,
  getQuestionsAdmin,
  getStats,
  getSubjectsAdmin,
  getTopicsAdmin,
  getUsers,
  patchCodingProblem,
  patchQuestion,
  patchSubject,
  patchTopic,
  patchUser,
  postCodingProblem,
  postQuestion,
  postSubject,
  postTopic,
  removeCodingProblem,
  removeQuestion,
  removeSubject,
  removeTopic,
} from '../../controllers/adminController.js';
import { authorize, protect } from '../../middlewares/authMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);

router.get('/users', getUsers);
router.patch('/users/:id', patchUser);

router.get('/subjects', getSubjectsAdmin);
router.post('/subjects', postSubject);
router.patch('/subjects/:id', patchSubject);
router.delete('/subjects/:id', removeSubject);

router.get('/topics', getTopicsAdmin);
router.post('/topics', postTopic);
router.patch('/topics/:id', patchTopic);
router.delete('/topics/:id', removeTopic);

router.get('/questions', getQuestionsAdmin);
router.post('/questions', postQuestion);
router.patch('/questions/:id', patchQuestion);
router.delete('/questions/:id', removeQuestion);

router.get('/coding-problems', getCodingProblemsAdmin);
router.post('/coding-problems', postCodingProblem);
router.patch('/coding-problems/:id', patchCodingProblem);
router.delete('/coding-problems/:id', removeCodingProblem);

export default router;
