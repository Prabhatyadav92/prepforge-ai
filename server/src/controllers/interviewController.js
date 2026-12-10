import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createInterviewSession,
  finalizeInterviewSession,
  getInterviewSessionDetail,
  listInterviewSessions,
  submitCandidateResponse,
} from '../services/interviewService.js';

export const startSession = asyncHandler(async (req, res) => {
  const session = await createInterviewSession(req.user, req.body);
  res.status(201).json({
    success: true,
    message: 'AI interview session started.',
    data: { session },
  });
});

export const respondToSession = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const result = await submitCandidateResponse(
    req.user,
    req.params.id,
    req.body,
    io
  );
  res.json({
    success: true,
    data: result,
  });
});

export const endSession = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const result = await finalizeInterviewSession(req.user, req.params.id, io);
  res.json({
    success: true,
    message: 'Interview completed and feedback report generated.',
    data: result,
  });
});

export const getSessions = asyncHandler(async (req, res) => {
  const result = await listInterviewSessions(req.user._id, req.query);
  res.json({
    success: true,
    data: {
      sessions: result.items,
      pagination: result.pagination,
    },
  });
});

export const getSessionById = asyncHandler(async (req, res) => {
  const result = await getInterviewSessionDetail(req.user._id, req.params.id);
  res.json({
    success: true,
    data: result,
  });
});
