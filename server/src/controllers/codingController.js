import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getCodingProblemBySlug,
  listCodingProblems,
  listProblemSubmissions,
  runProblemCode,
  submitProblemCode,
} from '../services/codingService.js';

export const getProblems = asyncHandler(async (req, res) => {
  const result = await listCodingProblems(req.user._id, req.query);
  res.json({
    success: true,
    data: result,
  });
});

export const getProblemDetail = asyncHandler(async (req, res) => {
  const result = await getCodingProblemBySlug(req.user._id, req.params.slug);
  res.json({
    success: true,
    data: result,
  });
});

export const runCode = asyncHandler(async (req, res) => {
  const result = await runProblemCode(req.params.slug, req.body);
  res.json({
    success: true,
    data: { result },
  });
});

export const submitCode = asyncHandler(async (req, res) => {
  const result = await submitProblemCode(req.user._id, req.params.slug, req.body);
  res.status(201).json({
    success: true,
    message:
      result.submission.status === 'Accepted'
        ? 'Accepted! All test cases passed.'
        : `Submission result: ${result.submission.status}`,
    data: result,
  });
});

export const getProblemSubmissions = asyncHandler(async (req, res) => {
  const result = await listProblemSubmissions(req.user._id, req.params.slug, req.query);
  res.json({
    success: true,
    data: {
      submissions: result.items,
      pagination: result.pagination,
    },
  });
});
