import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createCodingProblemAdmin,
  createQuestionAdmin,
  createSubjectAdmin,
  createTopicAdmin,
  deleteCodingProblemAdmin,
  deleteQuestionAdmin,
  deleteSubjectAdmin,
  deleteTopicAdmin,
  getPlatformStats,
  listCodingProblemsAdmin,
  listQuestionsAdmin,
  listSubjectsAdmin,
  listTopicsAdmin,
  listUsersAdmin,
  updateCodingProblemAdmin,
  updateQuestionAdmin,
  updateSubjectAdmin,
  updateTopicAdmin,
  updateUserAdmin,
} from '../services/adminService.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await getPlatformStats();
  res.json({ success: true, data: stats });
});

export const getUsers = asyncHandler(async (req, res) => {
  const result = await listUsersAdmin(req.query);
  res.json({
    success: true,
    data: { users: result.items, pagination: result.pagination },
  });
});

export const patchUser = asyncHandler(async (req, res) => {
  const user = await updateUserAdmin(req.params.id, req.body);
  res.json({ success: true, data: { user } });
});

export const getSubjectsAdmin = asyncHandler(async (_req, res) => {
  const subjects = await listSubjectsAdmin();
  res.json({ success: true, data: { subjects } });
});

export const postSubject = asyncHandler(async (req, res) => {
  const subject = await createSubjectAdmin(req.body);
  res.status(201).json({ success: true, data: { subject } });
});

export const patchSubject = asyncHandler(async (req, res) => {
  const subject = await updateSubjectAdmin(req.params.id, req.body);
  res.json({ success: true, data: { subject } });
});

export const removeSubject = asyncHandler(async (req, res) => {
  const result = await deleteSubjectAdmin(req.params.id);
  res.json({ success: true, data: result });
});

export const getTopicsAdmin = asyncHandler(async (req, res) => {
  const result = await listTopicsAdmin(req.query);
  res.json({
    success: true,
    data: { topics: result.items, pagination: result.pagination },
  });
});

export const postTopic = asyncHandler(async (req, res) => {
  const topic = await createTopicAdmin(req.body);
  res.status(201).json({ success: true, data: { topic } });
});

export const patchTopic = asyncHandler(async (req, res) => {
  const topic = await updateTopicAdmin(req.params.id, req.body);
  res.json({ success: true, data: { topic } });
});

export const removeTopic = asyncHandler(async (req, res) => {
  const result = await deleteTopicAdmin(req.params.id);
  res.json({ success: true, data: result });
});

export const getQuestionsAdmin = asyncHandler(async (req, res) => {
  const result = await listQuestionsAdmin(req.query);
  res.json({
    success: true,
    data: { questions: result.items, pagination: result.pagination },
  });
});

export const postQuestion = asyncHandler(async (req, res) => {
  const question = await createQuestionAdmin(req.user._id, req.body);
  res.status(201).json({ success: true, data: { question } });
});

export const patchQuestion = asyncHandler(async (req, res) => {
  const question = await updateQuestionAdmin(req.params.id, req.body);
  res.json({ success: true, data: { question } });
});

export const removeQuestion = asyncHandler(async (req, res) => {
  const result = await deleteQuestionAdmin(req.params.id);
  res.json({ success: true, data: result });
});

export const getCodingProblemsAdmin = asyncHandler(async (req, res) => {
  const result = await listCodingProblemsAdmin(req.query);
  res.json({
    success: true,
    data: { problems: result.items, pagination: result.pagination },
  });
});

export const postCodingProblem = asyncHandler(async (req, res) => {
  const problem = await createCodingProblemAdmin(req.body);
  res.status(201).json({ success: true, data: { problem } });
});

export const patchCodingProblem = asyncHandler(async (req, res) => {
  const problem = await updateCodingProblemAdmin(req.params.id, req.body);
  res.json({ success: true, data: { problem } });
});

export const removeCodingProblem = asyncHandler(async (req, res) => {
  const result = await deleteCodingProblemAdmin(req.params.id);
  res.json({ success: true, data: result });
});
