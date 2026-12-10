import { asyncHandler } from '../utils/asyncHandler.js';
import {
  ensureTodayGoal,
  getDashboardOverview,
} from '../services/progressService.js';

export const getOverview = asyncHandler(async (req, res) => {
  const overview = await getDashboardOverview(req.user);
  res.json({
    success: true,
    data: overview,
  });
});

export const updateDailyTargets = asyncHandler(async (req, res) => {
  const goal = await ensureTodayGoal(req.user._id);
  const { questionsTarget, codingTarget, revisionTarget, interviewTarget } = req.body;

  if (questionsTarget !== undefined) goal.targets.questionsTarget = questionsTarget;
  if (codingTarget !== undefined) goal.targets.codingTarget = codingTarget;
  if (revisionTarget !== undefined) goal.targets.revisionTarget = revisionTarget;
  if (interviewTarget !== undefined) goal.targets.interviewTarget = interviewTarget;

  await goal.save();

  res.json({
    success: true,
    message: 'Daily targets updated.',
    data: { dailyGoal: goal },
  });
});
