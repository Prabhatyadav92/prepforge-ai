import InterviewSession from '../models/InterviewSession.js';
import InterviewResponse from '../models/InterviewResponse.js';
import ApiError from '../utils/ApiError.js';
import { paginate } from '../utils/paginate.js';
import { retrieveInterviewContext } from './retrieverService.js';
import {
  evaluateAndGenerateFollowUp,
  generateInterviewReport,
  generateOpeningQuestion,
} from './aiService.js';
import {
  computePreparationScore,
  ensureTodayGoal,
  ensureUserProgress,
  logActivity,
} from './progressService.js';

export async function createInterviewSession(user, { category, difficulty, durationMinutes = 15 }) {
  const maxQuestions = durationMinutes >= 25 ? 7 : durationMinutes >= 15 ? 5 : 4;

  const retrievedContext = await retrieveInterviewContext({ category, difficulty });
  const openingQuestion = await generateOpeningQuestion({
    category,
    difficulty,
    user,
    retrievedContext,
  });

  const session = await InterviewSession.create({
    user: user._id,
    category,
    difficulty,
    durationMinutes,
    maxQuestions,
    status: 'active',
    currentTurnIndex: 0,
    ragContextUsed: retrievedContext.topics.length > 0,
    conversationHistory: [
      {
        role: 'interviewer',
        content: openingQuestion,
        inputMode: 'system',
        timestamp: new Date(),
      },
    ],
  });

  return session;
}

export async function submitCandidateResponse(
  user,
  sessionId,
  { answer, inputMode = 'text', responseTimeSeconds = 0 },
  io
) {
  const session = await InterviewSession.findOne({ _id: sessionId, user: user._id });
  if (!session) throw new ApiError(404, 'Interview session not found.');
  if (session.status !== 'active') {
    throw new ApiError(400, 'This interview session has already ended.');
  }

  const lastInterviewerMsg = [...session.conversationHistory]
    .reverse()
    .find((m) => m.role === 'interviewer');

  const questionText = lastInterviewerMsg?.content || 'Interview question';
  const turnIndex = session.currentTurnIndex;

  if (io) {
    io.to(`interview:${sessionId}`).emit('interview:thinking', { sessionId, turnIndex });
  }

  session.conversationHistory.push({
    role: 'candidate',
    content: answer.trim(),
    inputMode,
    timestamp: new Date(),
  });

  const retrievedContext = await retrieveInterviewContext({
    category: session.category,
    difficulty: session.difficulty,
    queryText: answer,
  });

  const aiResult = await evaluateAndGenerateFollowUp({
    category: session.category,
    difficulty: session.difficulty,
    questionText,
    candidateAnswer: answer.trim(),
    conversationHistory: session.conversationHistory,
    retrievedContext,
    turnIndex,
    maxQuestions: session.maxQuestions,
  });

  const responseDoc = await InterviewResponse.create({
    session: session._id,
    user: user._id,
    turnIndex,
    questionText,
    candidateAnswer: answer.trim(),
    inputMode,
    aiEvaluation: aiResult.evaluation,
    responseTimeSeconds,
  });

  session.currentTurnIndex = turnIndex + 1;

  if (aiResult.nextQuestion && session.currentTurnIndex < session.maxQuestions) {
    session.conversationHistory.push({
      role: 'interviewer',
      content: aiResult.nextQuestion,
      inputMode: 'system',
      timestamp: new Date(),
    });
    await session.save();

    if (io) {
      io.to(`interview:${sessionId}`).emit('interview:question', {
        sessionId,
        question: aiResult.nextQuestion,
        turnIndex: session.currentTurnIndex,
        lastEvaluation: aiResult.evaluation,
      });
    }

    return {
      session,
      lastEvaluation: responseDoc.aiEvaluation,
      completed: false,
    };
  }

  await session.save();
  const completedData = await finalizeInterviewSession(user, sessionId, io);
  return {
    ...completedData,
    lastEvaluation: responseDoc.aiEvaluation,
    completed: true,
  };
}

export async function finalizeInterviewSession(user, sessionId, io) {
  const session = await InterviewSession.findOne({ _id: sessionId, user: user._id });
  if (!session) throw new ApiError(404, 'Interview session not found.');

  if (session.status === 'completed') {
    return getInterviewSessionDetail(user._id, sessionId);
  }

  const responses = await InterviewResponse.find({ session: session._id })
    .sort({ turnIndex: 1 })
    .lean();

  const retrievedContext = await retrieveInterviewContext({
    category: session.category,
    difficulty: session.difficulty,
  });

  const reportData = await generateInterviewReport({
    category: session.category,
    difficulty: session.difficulty,
    responses,
    retrievedContext,
  });

  session.status = 'completed';
  session.endedAt = new Date();
  session.evaluationScores = reportData.evaluationScores;
  session.feedbackReport = reportData.feedbackReport;
  await session.save();

  // Update UserProgress, DailyGoal & Activity
  const progress = await ensureUserProgress(user._id);
  progress.interviewSessionsCompleted += 1;
  progress.preparationScore = computePreparationScore(progress);
  await progress.save();

  const goal = await ensureTodayGoal(user._id);
  goal.progress.interviewDone += 1;
  const intTask = goal.recommendedTasks.find((t) => t.kind === 'interview');
  if (intTask && goal.progress.interviewDone >= goal.targets.interviewTarget) {
    intTask.completed = true;
  }
  await goal.save();

  await logActivity({
    userId: user._id,
    type: 'INTERVIEW_COMPLETED',
    title: `AI Mock Interview: ${session.category} (${session.difficulty})`,
    description: `Overall evaluation score: ${reportData.evaluationScores.overallScore}/100`,
    points: Math.max(25, Math.round(reportData.evaluationScores.overallScore / 2)),
    metadata: {
      sessionId: session._id,
      score: reportData.evaluationScores.overallScore,
    },
  });

  if (io) {
    io.to(`interview:${sessionId}`).emit('interview:completed', {
      sessionId,
      evaluationScores: session.evaluationScores,
    });
  }

  return getInterviewSessionDetail(user._id, sessionId);
}

export async function listInterviewSessions(userId, query = {}) {
  const filter = { user: userId };
  if (query.category && query.category !== 'All') {
    filter.category = query.category;
  }
  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  return paginate(InterviewSession, filter, {
    page: query.page || 1,
    limit: query.limit || 10,
    sort: { createdAt: -1 },
    select:
      'category difficulty durationMinutes maxQuestions status currentTurnIndex evaluationScores startedAt endedAt createdAt',
  });
}

export async function getInterviewSessionDetail(userId, sessionId) {
  const [session, responses] = await Promise.all([
    InterviewSession.findOne({ _id: sessionId, user: userId }).lean(),
    InterviewResponse.find({ session: sessionId, user: userId })
      .sort({ turnIndex: 1 })
      .lean(),
  ]);

  if (!session) {
    throw new ApiError(404, 'Interview session not found.');
  }

  return { session, responses };
}
