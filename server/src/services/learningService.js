import mongoose from 'mongoose';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import ApiError from '../utils/ApiError.js';
import { paginate } from '../utils/paginate.js';
import {
  computePreparationScore,
  ensureTodayGoal,
  ensureUserProgress,
  logActivity,
} from './progressService.js';

export async function listSubjectsWithProgress(userId, { category } = {}) {
  const filter = { isPublished: true };
  if (category && category !== 'All') {
    filter.category = category;
  }

  const [subjects, topicCounts, progress] = await Promise.all([
    Subject.find(filter).sort({ category: 1, order: 1 }).lean(),
    Topic.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$subject', totalTopics: { $sum: 1 } } },
    ]),
    ensureUserProgress(userId),
  ]);

  const countMap = new Map(topicCounts.map((t) => [String(t._id), t.totalTopics]));
  const completedIds = (progress.completedTopicIds || []).map((id) => String(id));

  let completedBySubject = new Map();
  if (completedIds.length > 0) {
    const completedTopics = await Topic.find({
      _id: { $in: progress.completedTopicIds },
      isPublished: true,
    })
      .select('subject')
      .lean();
    completedTopics.forEach((t) => {
      const key = String(t.subject);
      completedBySubject.set(key, (completedBySubject.get(key) || 0) + 1);
    });
  }

  return subjects.map((sub) => {
    const idStr = String(sub._id);
    const totalTopics = countMap.get(idStr) || 0;
    const completedTopics = completedBySubject.get(idStr) || 0;
    const progressPercent =
      totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    return {
      ...sub,
      totalTopics,
      completedTopics,
      progressPercent,
    };
  });
}

export async function listTopicsBySubjectSlug(userId, subjectSlug, queryParams = {}) {
  const subject = await Subject.findOne({ slug: subjectSlug, isPublished: true }).lean();
  if (!subject) {
    throw new ApiError(404, `Subject "${subjectSlug}" not found.`);
  }

  const filter = { subject: subject._id, isPublished: true };
  if (queryParams.difficulty && queryParams.difficulty !== 'All') {
    filter.difficulty = queryParams.difficulty;
  }
  if (queryParams.search?.trim()) {
    const regex = new RegExp(queryParams.search.trim(), 'i');
    filter.$or = [{ title: regex }, { summary: regex }, { tags: regex }];
  }

  const [paginated, progress] = await Promise.all([
    paginate(Topic, filter, {
      page: queryParams.page || 1,
      limit: queryParams.limit || 50,
      sort: { order: 1, createdAt: 1 },
      select: 'title slug order difficulty estimatedMinutes summary tags',
    }),
    ensureUserProgress(userId),
  ]);

  const completedSet = new Set((progress.completedTopicIds || []).map(String));
  const bookmarkedSet = new Set((progress.bookmarkedTopicIds || []).map(String));

  const topics = paginated.items.map((t) => ({
    ...t,
    isCompleted: completedSet.has(String(t._id)),
    isBookmarked: bookmarkedSet.has(String(t._id)),
  }));

  return {
    subject,
    topics,
    pagination: paginated.pagination,
  };
}

export async function getTopicDetail(userId, idOrSlug, subjectSlug) {
  let topic = null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    topic = await Topic.findOne({ _id: idOrSlug, isPublished: true })
      .populate('subject', 'name slug category icon')
      .lean();
  } else {
    const filter = { slug: idOrSlug, isPublished: true };
    if (subjectSlug) {
      const subjectDoc = await Subject.findOne({ slug: subjectSlug }).select('_id').lean();
      if (subjectDoc) filter.subject = subjectDoc._id;
    }
    topic = await Topic.findOne(filter)
      .populate('subject', 'name slug category icon')
      .lean();
  }

  if (!topic) {
    throw new ApiError(404, 'Topic not found.');
  }

  const [questions, siblingTopics, progress] = await Promise.all([
    Question.find({ topic: topic._id, isPublished: true })
      .select(
        'type difficulty questionFormat prompt codeSnippet options correctAnswers sampleAnswer keyPoints explanation commonMistakes tags'
      )
      .lean(),
    Topic.find({ subject: topic.subject._id, isPublished: true })
      .sort({ order: 1 })
      .select('title slug order difficulty')
      .lean(),
    ensureUserProgress(userId),
  ]);

  const completedSet = new Set((progress.completedTopicIds || []).map(String));
  const bookmarkedSet = new Set((progress.bookmarkedTopicIds || []).map(String));

  // Hide correctAnswers on MCQs initially? Wait: for interactive topic practice, let's send sanitized MCQs
  // and let checkTopicMcq validate or include answer after submission!
  const mcqs = questions
    .filter((q) => q.type === 'MCQ')
    .map((q) => ({
      _id: q._id,
      difficulty: q.difficulty,
      questionFormat: q.questionFormat,
      prompt: q.prompt,
      codeSnippet: q.codeSnippet,
      options: q.options,
      tags: q.tags,
    }));

  const interviewQuestions = questions.filter((q) => q.type === 'Interview');

  const currentIndex = siblingTopics.findIndex(
    (s) => String(s._id) === String(topic._id)
  );
  const prevTopic = currentIndex > 0 ? siblingTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < siblingTopics.length - 1
      ? siblingTopics[currentIndex + 1]
      : null;

  return {
    topic: {
      ...topic,
      isCompleted: completedSet.has(String(topic._id)),
      isBookmarked: bookmarkedSet.has(String(topic._id)),
    },
    mcqs,
    interviewQuestions,
    outline: siblingTopics.map((s) => ({
      ...s,
      isCompleted: completedSet.has(String(s._id)),
    })),
    prevTopic,
    nextTopic,
  };
}

export async function toggleTopicComplete(userId, topicId) {
  const topic = await Topic.findOne({ _id: topicId, isPublished: true })
    .populate('subject', 'name')
    .lean();
  if (!topic) {
    throw new ApiError(404, 'Topic not found.');
  }

  const progress = await ensureUserProgress(userId);
  const idStr = String(topic._id);
  const alreadyCompleted = progress.completedTopicIds.some((id) => String(id) === idStr);

  if (alreadyCompleted) {
    progress.completedTopicIds = progress.completedTopicIds.filter(
      (id) => String(id) !== idStr
    );
  } else {
    progress.completedTopicIds.push(topic._id);
  }

  progress.preparationScore = computePreparationScore(progress);
  await progress.save();

  if (!alreadyCompleted) {
    const goal = await ensureTodayGoal(userId);
    goal.progress.revisionDone += 1;
    const revTask = goal.recommendedTasks.find((t) => t.kind === 'revision');
    if (revTask && goal.progress.revisionDone >= goal.targets.revisionTarget) {
      revTask.completed = true;
    }
    await goal.save();

    await logActivity({
      userId,
      type: 'TOPIC_COMPLETED',
      title: `Completed: ${topic.title}`,
      description: `${topic.subject?.name || 'Module'} learning topic`,
      points: 15,
      metadata: { topicId: topic._id },
    });
  }

  return {
    isCompleted: !alreadyCompleted,
    completedCount: progress.completedTopicIds.length,
  };
}

export async function toggleTopicBookmark(userId, topicId) {
  const topic = await Topic.findOne({ _id: topicId, isPublished: true }).select('_id').lean();
  if (!topic) {
    throw new ApiError(404, 'Topic not found.');
  }

  const progress = await ensureUserProgress(userId);
  const idStr = String(topic._id);
  const alreadyBookmarked = progress.bookmarkedTopicIds.some((id) => String(id) === idStr);

  if (alreadyBookmarked) {
    progress.bookmarkedTopicIds = progress.bookmarkedTopicIds.filter(
      (id) => String(id) !== idStr
    );
  } else {
    progress.bookmarkedTopicIds.push(topic._id);
  }

  await progress.save();

  return {
    isBookmarked: !alreadyBookmarked,
    bookmarkedCount: progress.bookmarkedTopicIds.length,
  };
}

export async function getBookmarkedTopics(userId) {
  const progress = await ensureUserProgress(userId);
  const bookmarkedIds = progress.bookmarkedTopicIds || [];
  if (bookmarkedIds.length === 0) return [];

  const completedSet = new Set((progress.completedTopicIds || []).map(String));
  const topics = await Topic.find({
    _id: { $in: bookmarkedIds },
    isPublished: true,
  })
    .populate('subject', 'name slug category')
    .select('title slug difficulty estimatedMinutes summary content.commonMistakes subject')
    .lean();

  return topics.map((t) => ({
    ...t,
    isCompleted: completedSet.has(String(t._id)),
    isBookmarked: true,
  }));
}

export async function searchLearningCatalog(queryText, { page = 1, limit = 12 } = {}) {
  const q = (queryText || '').trim();
  if (!q) {
    return { topics: [], questions: [] };
  }
  const regex = new RegExp(q, 'i');

  const [topicsResult, questions] = await Promise.all([
    paginate(
      Topic,
      {
        isPublished: true,
        $or: [{ title: regex }, { summary: regex }, { tags: regex }],
      },
      {
        page,
        limit,
        populate: { path: 'subject', select: 'name slug category' },
        select: 'title slug difficulty estimatedMinutes summary tags subject',
      }
    ),
    Question.find({
      isPublished: true,
      $or: [{ prompt: regex }, { tags: regex }],
    })
      .populate('subject', 'name slug')
      .populate('topic', 'title slug')
      .limit(8)
      .select('type difficulty prompt subject topic')
      .lean(),
  ]);

  return {
    topics: topicsResult.items,
    pagination: topicsResult.pagination,
    questions,
  };
}

export async function checkTopicMcqAnswer(topicId, questionId, selectedOptions = []) {
  const question = await Question.findOne({
    _id: questionId,
    topic: topicId,
    type: 'MCQ',
    isPublished: true,
  }).lean();

  if (!question) {
    throw new ApiError(404, 'MCQ question not found for this topic.');
  }

  const expected = [...(question.correctAnswers || [])].sort();
  const received = [...new Set(selectedOptions)].sort();
  const isCorrect =
    expected.length === received.length &&
    expected.every((val, idx) => val === received[idx]);

  return {
    questionId: question._id,
    isCorrect,
    correctAnswers: question.correctAnswers,
    explanation: question.explanation,
    commonMistakes: question.commonMistakes,
  };
}

export async function listQABank(query = {}) {
  const filter = { isPublished: true };
  if (query.type && query.type !== 'all') {
    filter.type = query.type;
  }
  if (query.subject && query.subject !== 'all') {
    const sub = await Subject.findOne({ slug: query.subject }).select('_id').lean();
    if (sub) filter.subject = sub._id;
  }
  if (query.difficulty && query.difficulty !== 'All') {
    filter.difficulty = query.difficulty;
  }
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ prompt: regex }, { sampleAnswer: regex }, { tags: regex }];
  }

  return paginate(Question, filter, {
    page: query.page || 1,
    limit: query.limit || 25,
    sort: { type: 1, subject: 1, createdAt: 1 },
    populate: [
      { path: 'subject', select: 'name slug category' },
      { path: 'topic', select: 'title slug' },
    ],
  });
}
