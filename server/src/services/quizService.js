import mongoose from 'mongoose';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Question from '../models/Question.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import ApiError from '../utils/ApiError.js';
import { paginate } from '../utils/paginate.js';
import {
  computePreparationScore,
  ensureTodayGoal,
  ensureUserProgress,
  logActivity,
} from './progressService.js';

function isAnswerMatch(correctAnswers = [], selectedOptions = []) {
  const expected = [...new Set(correctAnswers)].sort();
  const chosen = [...new Set(selectedOptions)].sort();
  return (
    expected.length > 0 &&
    expected.length === chosen.length &&
    expected.every((val, idx) => val === chosen[idx])
  );
}

export async function getQuizBuilderMeta() {
  const [subjects, topics, subjectCounts, topicCounts, totalMcqs] = await Promise.all([
    Subject.find({ isPublished: true }).sort({ category: 1, order: 1 }).select('name slug category').lean(),
    Topic.find({ isPublished: true }).sort({ order: 1 }).select('title slug subject').lean(),
    Question.aggregate([
      { $match: { type: 'MCQ', isPublished: true } },
      { $group: { _id: '$subject', count: { $sum: 1 } } },
    ]),
    Question.aggregate([
      { $match: { type: 'MCQ', isPublished: true } },
      { $group: { _id: '$topic', count: { $sum: 1 } } },
    ]),
    Question.countDocuments({ type: 'MCQ', isPublished: true }),
  ]);

  const subCountMap = new Map(subjectCounts.map((s) => [String(s._id), s.count]));
  const topicCountMap = new Map(topicCounts.map((t) => [String(t._id), t.count]));

  return {
    totalMcqs,
    subjects: subjects.map((s) => ({
      ...s,
      mcqCount: subCountMap.get(String(s._id)) || 0,
    })),
    topics: topics.map((t) => ({
      ...t,
      mcqCount: topicCountMap.get(String(t._id)) || 0,
    })),
  };
}

export async function generateAndStartQuiz(userId, payload) {
  const { mode, scope, subjectId, topicId, difficulty = 'All', questionCount } = payload;

  const match = { type: 'MCQ', isPublished: true };
  let titleParts = [];

  if (scope === 'topic') {
    if (!topicId) throw new ApiError(400, 'Select a topic for topic-wise quiz.');
    const topic = await Topic.findById(topicId).populate('subject', 'name').lean();
    if (!topic) throw new ApiError(404, 'Selected topic not found.');
    match.topic = new mongoose.Types.ObjectId(topicId);
    titleParts.push(`${topic.title}`);
  } else if (scope === 'subject') {
    if (!subjectId) throw new ApiError(400, 'Select a subject for subject-wise quiz.');
    const subject = await Subject.findById(subjectId).lean();
    if (!subject) throw new ApiError(404, 'Selected subject not found.');
    match.subject = new mongoose.Types.ObjectId(subjectId);
    titleParts.push(`${subject.name}`);
  } else if (scope === 'placement-pack') {
    titleParts.push('Campus Placement Full Mock');
  } else {
    titleParts.push('MERN & CS Mixed Quiz');
  }

  if (difficulty && difficulty !== 'All') {
    match.difficulty = difficulty;
    titleParts.push(difficulty);
  }

  const sampled = await Question.aggregate([
    { $match: match },
    { $sample: { size: Number(questionCount) } },
    { $project: { _id: 1 } },
  ]);

  if (sampled.length === 0) {
    throw new ApiError(400, 'No MCQs available for the selected filters. Try broadening your scope or difficulty.');
  }

  const questionIds = sampled.map((q) => q._id);
  const actualCount = questionIds.length;
  const durationMinutes = Math.max(5, Math.round(actualCount * 1.2));

  const quiz = await Quiz.create({
    title: `${titleParts.join(' · ')} (${actualCount} Qs)`,
    mode,
    scope,
    subject: subjectId || null,
    topic: topicId || null,
    difficulty,
    requestedCount: Number(questionCount),
    questionCount: actualCount,
    durationMinutes,
    questions: questionIds,
    createdBy: userId,
  });

  const attempt = await createAttemptRecord(userId, quiz);

  return {
    quiz,
    attemptId: attempt._id,
  };
}

async function createAttemptRecord(userId, quiz) {
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + quiz.durationMinutes * 60 * 1000);

  return QuizAttempt.create({
    user: userId,
    quiz: quiz._id,
    mode: quiz.mode,
    status: 'in_progress',
    startedAt,
    expiresAt,
    maxScore: quiz.questions.length,
    answers: quiz.questions.map((qId) => ({
      question: qId,
      selectedOptions: [],
      isCorrect: false,
      checkedInPractice: false,
    })),
    markedForReview: [],
  });
}

export async function startAttemptForQuiz(userId, quizId) {
  const quiz = await Quiz.findById(quizId).lean();
  if (!quiz) throw new ApiError(404, 'Quiz not found.');
  const attempt = await createAttemptRecord(userId, quiz);
  return attempt;
}

export async function getAttemptDetail(userId, attemptId) {
  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId })
    .populate('quiz')
    .lean();

  if (!attempt) {
    throw new ApiError(404, 'Quiz attempt not found.');
  }

  // Auto-finalize if timer expired while still in_progress
  if (attempt.status === 'in_progress' && new Date() > new Date(attempt.expiresAt)) {
    return finalizeAttempt(userId, attemptId, { expired: true });
  }

  const questionIds = attempt.quiz?.questions || [];
  const questions = await Question.find({ _id: { $in: questionIds } })
    .populate('subject', 'name slug')
    .populate('topic', 'title slug')
    .lean();

  const questionMap = new Map(questions.map((q) => [String(q._id), q]));
  const answerMap = new Map(
    (attempt.answers || []).map((a) => [String(a.question), a])
  );

  const isCompleted = attempt.status !== 'in_progress';

  const orderedQuestions = questionIds
    .map((id) => questionMap.get(String(id)))
    .filter(Boolean)
    .map((q) => {
      const ans = answerMap.get(String(q._id));
      const revealFeedback =
        isCompleted || (attempt.mode === 'practice' && ans?.checkedInPractice);

      return {
        _id: q._id,
        difficulty: q.difficulty,
        questionFormat: q.questionFormat,
        prompt: q.prompt,
        codeSnippet: q.codeSnippet,
        options: q.options,
        subject: q.subject,
        topic: q.topic,
        selectedOptions: ans?.selectedOptions || [],
        checkedInPractice: Boolean(ans?.checkedInPractice),
        ...(revealFeedback
          ? {
              isCorrect: Boolean(ans?.isCorrect),
              correctAnswers: q.correctAnswers,
              explanation: q.explanation,
              commonMistakes: q.commonMistakes,
            }
          : {}),
      };
    });

  return {
    attempt: {
      ...attempt,
      questions: orderedQuestions,
    },
  };
}

export async function saveAttemptProgress(userId, attemptId, { answers, markedForReview }) {
  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId });
  if (!attempt) throw new ApiError(404, 'Quiz attempt not found.');
  if (attempt.status !== 'in_progress') {
    throw new ApiError(400, 'Cannot modify a submitted quiz attempt.');
  }

  if (Array.isArray(answers)) {
    const incomingMap = new Map(
      answers.map((a) => [String(a.questionId), a.selectedOptions || []])
    );
    attempt.answers.forEach((entry) => {
      const key = String(entry.question);
      if (incomingMap.has(key)) {
        entry.selectedOptions = incomingMap.get(key);
      }
    });
  }

  if (Array.isArray(markedForReview)) {
    attempt.markedForReview = markedForReview;
  }

  await attempt.save();
  return { saved: true };
}

export async function checkPracticeQuestion(userId, attemptId, questionId, selectedOptions) {
  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId });
  if (!attempt) throw new ApiError(404, 'Quiz attempt not found.');
  if (attempt.mode !== 'practice') {
    throw new ApiError(400, 'Instant checking is only enabled in Practice Mode.');
  }
  if (attempt.status !== 'in_progress') {
    throw new ApiError(400, 'This quiz attempt has already been submitted.');
  }

  const question = await Question.findById(questionId).lean();
  if (!question) throw new ApiError(404, 'Question not found.');

  const isCorrect = isAnswerMatch(question.correctAnswers, selectedOptions);

  const entry = attempt.answers.find((a) => String(a.question) === String(questionId));
  if (entry) {
    entry.selectedOptions = selectedOptions;
    entry.isCorrect = isCorrect;
    entry.checkedInPractice = true;
  }
  await attempt.save();

  return {
    questionId,
    isCorrect,
    correctAnswers: question.correctAnswers,
    explanation: question.explanation,
    commonMistakes: question.commonMistakes,
  };
}

export async function finalizeAttempt(userId, attemptId, { answers, markedForReview, expired = false } = {}) {
  const attempt = await QuizAttempt.findOne({ _id: attemptId, user: userId }).populate('quiz');
  if (!attempt) throw new ApiError(404, 'Quiz attempt not found.');

  if (attempt.status !== 'in_progress') {
    return getAttemptDetail(userId, attemptId);
  }

  if (Array.isArray(answers)) {
    const incomingMap = new Map(
      answers.map((a) => [String(a.questionId), a.selectedOptions || []])
    );
    attempt.answers.forEach((entry) => {
      const key = String(entry.question);
      if (incomingMap.has(key)) {
        entry.selectedOptions = incomingMap.get(key);
      }
    });
  }
  if (Array.isArray(markedForReview)) {
    attempt.markedForReview = markedForReview;
  }

  const questionIds = attempt.answers.map((a) => a.question);
  const questions = await Question.find({ _id: { $in: questionIds } })
    .populate('topic', 'title slug')
    .populate('subject', 'name slug')
    .lean();

  const qMap = new Map(questions.map((q) => [String(q._id), q]));
  const topicStats = new Map();

  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  attempt.answers.forEach((entry) => {
    const q = qMap.get(String(entry.question));
    if (!q) return;

    const selected = entry.selectedOptions || [];
    const correct = selected.length > 0 && isAnswerMatch(q.correctAnswers, selected);
    entry.isCorrect = correct;

    if (selected.length === 0) {
      unattemptedCount += 1;
    } else if (correct) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    if (q.topic) {
      const tKey = String(q.topic._id);
      const current = topicStats.get(tKey) || {
        topic: q.topic._id,
        topicTitle: q.topic.title,
        topicSlug: q.topic.slug,
        subjectSlug: q.subject?.slug || '',
        subjectName: q.subject?.name || '',
        total: 0,
        correct: 0,
      };
      current.total += 1;
      if (correct) current.correct += 1;
      topicStats.set(tKey, current);
    }
  });

  const totalQs = attempt.answers.length || 1;
  const accuracy = Math.round((correctCount / totalQs) * 100);

  const topicBreakdown = Array.from(topicStats.values()).map((item) => ({
    ...item,
    accuracy: Math.round((item.correct / item.total) * 100),
  }));

  const weakTopics = topicBreakdown
    .filter((t) => t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy)
    .map((t) => ({
      topic: t.topic,
      topicTitle: t.topicTitle,
      topicSlug: t.topicSlug,
      subjectSlug: t.subjectSlug,
      subjectName: t.subjectName,
      accuracy: t.accuracy,
    }));

  const now = new Date();
  const maxDurationSec = (attempt.quiz?.durationMinutes || 15) * 60;
  const elapsedSec = Math.max(
    1,
    Math.min(maxDurationSec, Math.round((now - new Date(attempt.startedAt)) / 1000))
  );

  const isTimedOut = expired || now > new Date(attempt.expiresAt);

  attempt.status = isTimedOut ? 'expired' : 'submitted';
  attempt.submittedAt = now;
  attempt.timeTakenSeconds = elapsedSec;
  attempt.score = correctCount;
  attempt.maxScore = totalQs;
  attempt.correctCount = correctCount;
  attempt.incorrectCount = incorrectCount;
  attempt.unattemptedCount = unattemptedCount;
  attempt.accuracy = accuracy;
  attempt.topicBreakdown = topicBreakdown;
  attempt.weakTopics = weakTopics;

  await attempt.save();

  // Sync UserProgress, DailyGoal, and Activity
  const progress = await ensureUserProgress(userId);
  progress.totalQuestionsAttempted += totalQs;
  progress.totalCorrectAnswers += correctCount;

  // Merge weak areas with rolling updates
  const weakMap = new Map(
    (progress.weakAreas || []).map((w) => [w.topicTitle, w])
  );
  topicBreakdown.forEach((tb) => {
    const prev = weakMap.get(tb.topicTitle);
    if (tb.accuracy < 70) {
      weakMap.set(tb.topicTitle, {
        topic: tb.topic,
        topicTitle: tb.topicTitle,
        subjectName: tb.subjectName,
        accuracy: prev ? Math.round((prev.accuracy + tb.accuracy) / 2) : tb.accuracy,
        attempts: (prev?.attempts || 0) + tb.total,
      });
    } else if (prev && tb.accuracy >= 80) {
      weakMap.delete(tb.topicTitle);
    }
  });

  progress.weakAreas = Array.from(weakMap.values())
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 6);
  progress.preparationScore = computePreparationScore(progress);
  await progress.save();

  const goal = await ensureTodayGoal(userId);
  goal.progress.questionsDone += totalQs;
  const mcqTask = goal.recommendedTasks.find((t) => t.kind === 'mcq');
  if (mcqTask && goal.progress.questionsDone >= goal.targets.questionsTarget) {
    mcqTask.completed = true;
  }
  await goal.save();

  await logActivity({
    userId,
    type: 'QUIZ_COMPLETED',
    title: attempt.quiz?.title || 'Completed MCQ Assessment',
    description: `Scored ${correctCount}/${totalQs} (${accuracy}% accuracy)`,
    points: Math.max(15, correctCount * 3),
    metadata: {
      attemptId: attempt._id,
      questionsCount: totalQs,
      accuracy,
      mode: attempt.mode,
    },
  });

  return getAttemptDetail(userId, attemptId);
}

export async function listUserAttempts(userId, query = {}) {
  const filter = { user: userId };
  if (query.mode && query.mode !== 'all') {
    filter.mode = query.mode;
  }
  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  return paginate(QuizAttempt, filter, {
    page: query.page || 1,
    limit: query.limit || 10,
    sort: { createdAt: -1 },
    populate: { path: 'quiz', select: 'title mode scope questionCount durationMinutes' },
    select:
      'quiz mode status score maxScore correctCount incorrectCount unattemptedCount accuracy timeTakenSeconds startedAt submittedAt createdAt',
  });
}
