import { asyncHandler } from '../utils/asyncHandler.js';
import { getCampusLeaderboard } from '../services/leaderboardService.js';

export const getLeaderboard = asyncHandler(async (req, res) => {
  const result = await getCampusLeaderboard(req.user._id, req.query);
  res.json({
    success: true,
    data: result,
  });
});
