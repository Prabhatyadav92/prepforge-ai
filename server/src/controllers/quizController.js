import { asyncHandler } from '../utils/asyncHandler.js';
import {
  checkPracticeQuestion,
  finalizeAttempt,
  generateAndStartQuiz,
  getAttemptDetail,
  getQuizBuilderMeta,
  listUserAttempts,
  saveAttemptProgress,
  startAttemptForQuiz,
} from '../services/quizService.js';

export const getBuilderMeta = asyncHandler(async (_req, res) => {
  const meta = await getQuizBuilderMeta();
  res.json({
    success: true,
    data: meta,
  });
});

export const generateQuiz = asyncHandler(async (req, res) => {
  const result = await generateAndStartQuiz(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Quiz generated successfully.',
    data: result,
  });
});

export const startAttempt = asyncHandler(async (req, res) => {
  const attempt = await startAttemptForQuiz(req.user._id, req.params.quizId);
  res.status(201).json({
    success: true,
    data: { attemptId: attempt._id },
  });
});

export const getAttempt = asyncHandler(async (req, res) => {
  const result = await getAttemptDetail(req.user._id, req.params.attemptId);
  res.json({
    success: true,
    data: result,
  });
});

export const saveProgress = asyncHandler(async (req, res) => {
  const result = await saveAttemptProgress(
    req.user._id,
    req.params.attemptId,
    req.body
  );
  res.json({
    success: true,
    data: result,
  });
});

export const checkPracticeAnswer = asyncHandler(async (req, res) => {
  const { questionId, selectedOptions } = req.body;
  const result = await checkPracticeQuestion(
    req.user._id,
    req.params.attemptId,
    questionId,
    selectedOptions
  );
  res.json({
    success: true,
    data: result,
  });
});

export const submitQuizAttempt = asyncHandler(async (req, res) => {
  const result = await finalizeAttempt(
    req.user._id,
    req.params.attemptId,
    req.body
  );
  res.json({
    success: true,
    message: 'Assessment submitted and graded.',
    data: result,
  });
});

export const getAttemptHistory = asyncHandler(async (req, res) => {
  const result = await listUserAttempts(req.user._id, req.query);
  res.json({
    success: true,
    data: {
      attempts: result.items,
      pagination: result.pagination,
    },
  });
});
