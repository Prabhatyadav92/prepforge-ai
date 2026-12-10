import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import CodingProblem from '../models/CodingProblem.js';
import CodingSubmission from '../models/CodingSubmission.js';
import QuizAttempt from '../models/QuizAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import Activity from '../models/Activity.js';
import ApiError from '../utils/ApiError.js';
import { paginate } from '../utils/paginate.js';

export async function getPlatformStats() {
  const [
    totalStudents,
    activeStudents,
    totalAdmins,
    totalSubjects,
    totalTopics,
    totalMcqs,
    totalInterviewQs,
    totalCodingProblems,
    totalQuizAttempts,
    totalCodingSubmissions,
    acceptedSubmissions,
    totalInterviews,
    codingCategoryCounts,
    recentActivityTrend,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', isActive: true }),
    User.countDocuments({ role: 'admin' }),
    Subject.countDocuments(),
    Topic.countDocuments(),
    Question.countDocuments({ type: 'MCQ' }),
    Question.countDocuments({ type: 'Interview' }),
    CodingProblem.countDocuments(),
    QuizAttempt.countDocuments({ status: { $ne: 'in_progress' } }),
    CodingSubmission.countDocuments(),
    CodingSubmission.countDocuments({ status: 'Accepted' }),
    InterviewSession.countDocuments(),
    CodingProblem.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Activity.aggregate([
      {
        $group: {
          _id: '$date',
          events: { $sum: 1 },
          points: { $sum: '$points' },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 7 },
    ]),
  ]);

  return {
    kpis: {
      totalStudents,
      activeStudents,
      totalAdmins,
      totalSubjects,
      totalTopics,
      totalMcqs,
      totalInterviewQs,
      totalCodingProblems,
      totalQuizAttempts,
      totalCodingSubmissions,
      acceptedSubmissions,
      totalInterviews,
    },
    codingByCategory: codingCategoryCounts.map((c) => ({
      category: c._id,
      count: c.count,
    })),
    activityTrend: recentActivityTrend
      .reverse()
      .map((d) => ({ date: d._id, events: d.events, points: d.points })),
  };
}

export async function listUsersAdmin(query = {}) {
  const filter = {};
  if (query.role && query.role !== 'all') filter.role = query.role;
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { collegeName: regex }];
  }
  return paginate(User, filter, {
    page: query.page || 1,
    limit: query.limit || 20,
    sort: { createdAt: -1 },
    select: 'fullName email role collegeName graduationYear targetRole experienceLevel isActive lastLoginAt createdAt',
  });
}

export async function updateUserAdmin(userId, updates) {
  const allowed = {};
  if (typeof updates.isActive === 'boolean') allowed.isActive = updates.isActive;
  if (updates.role && ['student', 'admin'].includes(updates.role)) {
    allowed.role = updates.role;
  }
  const user = await User.findByIdAndUpdate(userId, { $set: allowed }, { new: true });
  if (!user) throw new ApiError(404, 'User not found.');
  return user.toSafeJSON();
}

export async function listSubjectsAdmin() {
  return Subject.find().sort({ category: 1, order: 1 }).lean();
}

export async function createSubjectAdmin(payload) {
  return Subject.create(payload);
}

export async function updateSubjectAdmin(id, payload) {
  const doc = await Subject.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Subject not found.');
  return doc;
}

export async function deleteSubjectAdmin(id) {
  const doc = await Subject.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, 'Subject not found.');
  return { deleted: true };
}

export async function listTopicsAdmin(query = {}) {
  const filter = {};
  if (query.subject) filter.subject = query.subject;
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { slug: regex }];
  }
  return paginate(Topic, filter, {
    page: query.page || 1,
    limit: query.limit || 25,
    sort: { order: 1, createdAt: -1 },
    populate: { path: 'subject', select: 'name slug category' },
    select: 'title slug subject difficulty estimatedMinutes isPublished order createdAt',
  });
}

export async function createTopicAdmin(payload) {
  return Topic.create(payload);
}

export async function updateTopicAdmin(id, payload) {
  const doc = await Topic.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Topic not found.');
  return doc;
}

export async function deleteTopicAdmin(id) {
  const doc = await Topic.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, 'Topic not found.');
  return { deleted: true };
}

export async function listQuestionsAdmin(query = {}) {
  const filter = {};
  if (query.type && query.type !== 'all') filter.type = query.type;
  if (query.subject) filter.subject = query.subject;
  if (query.difficulty && query.difficulty !== 'All') filter.difficulty = query.difficulty;
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ prompt: regex }, { tags: regex }];
  }
  return paginate(Question, filter, {
    page: query.page || 1,
    limit: query.limit || 20,
    sort: { createdAt: -1 },
    populate: [
      { path: 'subject', select: 'name slug' },
      { path: 'topic', select: 'title slug' },
    ],
  });
}

export async function createQuestionAdmin(userId, payload) {
  return Question.create({ ...payload, createdBy: userId });
}

export async function updateQuestionAdmin(id, payload) {
  const doc = await Question.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Question not found.');
  return doc;
}

export async function deleteQuestionAdmin(id) {
  const doc = await Question.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, 'Question not found.');
  return { deleted: true };
}

export async function listCodingProblemsAdmin(query = {}) {
  const filter = {};
  if (query.category && query.category !== 'All') filter.category = query.category;
  if (query.difficulty && query.difficulty !== 'All') filter.difficulty = query.difficulty;
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { slug: regex }];
  }
  return paginate(CodingProblem, filter, {
    page: query.page || 1,
    limit: query.limit || 25,
    sort: { createdAt: -1 },
    select: 'title slug category difficulty functionName totalSubmissions totalAccepted isPublished testCases createdAt',
  });
}

export async function createCodingProblemAdmin(payload) {
  return CodingProblem.create(payload);
}

export async function updateCodingProblemAdmin(id, payload) {
  const doc = await CodingProblem.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Coding problem not found.');
  return doc;
}

export async function deleteCodingProblemAdmin(id) {
  const doc = await CodingProblem.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, 'Coding problem not found.');
  return { deleted: true };
}
