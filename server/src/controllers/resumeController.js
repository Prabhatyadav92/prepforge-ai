import { asyncHandler } from '../utils/asyncHandler.js';
import { analyzeResume } from '../services/resumeService.js';

export const analyzeResumeController = asyncHandler(async (req, res) => {
  const report = await analyzeResume(req.body);
  res.json({
    success: true,
    data: { report },
  });
});
