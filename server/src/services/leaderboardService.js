import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';

export async function getCampusLeaderboard(currentUserId, query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const userFilter = { role: 'student', isActive: true };
  if (query.college?.trim()) {
    userFilter.collegeName = new RegExp(query.college.trim(), 'i');
  }
  if (query.targetRole && query.targetRole !== 'All') {
    userFilter.targetRole = query.targetRole;
  }

  const users = await User.find(userFilter)
    .select('fullName collegeName graduationYear targetRole experienceLevel')
    .lean();

  const userMap = new Map(users.map((u) => [String(u._id), u]));
  const userIds = users.map((u) => u._id);

  const progresses = await UserProgress.find({ user: { $in: userIds } })
    .sort({ preparationScore: -1, codingProblemsSolved: -1, currentStreak: -1 })
    .lean();

  const progressMap = new Map(progresses.map((p) => [String(p.user), p]));

  const ranked = users
    .map((u) => {
      const prog = progressMap.get(String(u._id));
      const attempts = prog?.totalQuestionsAttempted || 0;
      const correct = prog?.totalCorrectAnswers || 0;
      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

      return {
        userId: u._id,
        fullName: u.fullName,
        collegeName: u.collegeName || 'Campus Member',
        graduationYear: u.graduationYear,
        targetRole: u.targetRole,
        preparationScore: prog?.preparationScore || 0,
        codingProblemsSolved: prog?.codingProblemsSolved || 0,
        interviewSessionsCompleted: prog?.interviewSessionsCompleted || 0,
        currentStreak: prog?.currentStreak || 0,
        accuracy,
      };
    })
    .sort(
      (a, b) =>
        b.preparationScore - a.preparationScore ||
        b.codingProblemsSolved - a.codingProblemsSolved ||
        b.currentStreak - a.currentStreak
    )
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      isCurrentUser: String(entry.userId) === String(currentUserId),
    }));

  const currentUserEntry =
    ranked.find((r) => String(r.userId) === String(currentUserId)) || null;

  const colleges = Array.from(
    new Set(users.map((u) => u.collegeName).filter(Boolean))
  ).sort();

  const total = ranked.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    entries: ranked.slice(skip, skip + limit),
    currentUserRank: currentUserEntry,
    colleges,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}
