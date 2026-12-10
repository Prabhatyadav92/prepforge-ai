import UserProgress from '../models/UserProgress.js';
import DailyGoal from '../models/DailyGoal.js';
import Activity from '../models/Activity.js';
import Topic from '../models/Topic.js';
import Subject from '../models/Subject.js';

export function formatDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function getLastNDates(days) {
  const dates = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    dates.push(formatDateKey(d));
  }
  return dates;
}

const DEFAULT_RECOMMENDED_TASKS = [
  {
    id: 'task-mcq',
    kind: 'mcq',
    title: 'Solve 10 MERN & CS MCQs',
    subtitle: 'Build speed and accuracy for placement rounds',
    targetPath: '/quizzes',
    completed: false,
  },
  {
    id: 'task-coding',
    kind: 'coding',
    title: 'Complete 2 Coding Challenges',
    subtitle: 'Practice JavaScript & DSA problem solving',
    targetPath: '/coding',
    completed: false,
  },
  {
    id: 'task-revision',
    kind: 'revision',
    title: 'Revise 2 Core Topics',
    subtitle: 'Event Loop, Closures, or DBMS Normalization',
    targetPath: '/learn',
    completed: false,
  },
  {
    id: 'task-interview',
    kind: 'interview',
    title: 'Take 1 AI Mock Interview',
    subtitle: 'Practice explaining concepts clearly out loud',
    targetPath: '/interviews',
    completed: false,
  },
];

export async function ensureUserProgress(userId) {
  let progress = await UserProgress.findOne({ user: userId });
  if (!progress) {
    progress = await UserProgress.create({
      user: userId,
      preparationScore: 0,
      weakAreas: [],
    });
  }
  return progress;
}

export async function ensureTodayGoal(userId) {
  const today = formatDateKey();
  let goal = await DailyGoal.findOne({ user: userId, date: today });
  if (!goal) {
    goal = await DailyGoal.create({
      user: userId,
      date: today,
      recommendedTasks: DEFAULT_RECOMMENDED_TASKS,
    });
  }
  return goal;
}

export async function logActivity({ userId, type, title, description = '', points = 10, metadata = {} }) {
  const today = formatDateKey();
  const activity = await Activity.create({
    user: userId,
    date: today,
    type,
    title,
    description,
    points,
    metadata,
  });

  const progress = await ensureUserProgress(userId);
  if (progress.lastActiveDate !== today) {
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayKey = formatDateKey(yesterday);

    if (progress.lastActiveDate === yesterdayKey) {
      progress.currentStreak += 1;
    } else {
      progress.currentStreak = Math.max(1, progress.currentStreak === 0 ? 1 : 1);
    }
    progress.longestStreak = Math.max(progress.longestStreak, progress.currentStreak);
    progress.lastActiveDate = today;
    await progress.save();
  }

  return activity;
}

export function computePreparationScore(progress) {
  const accuracy =
    progress.totalQuestionsAttempted > 0
      ? (progress.totalCorrectAnswers / progress.totalQuestionsAttempted) * 100
      : 0;
  const codingFactor = Math.min(100, progress.codingProblemsSolved * 4);
  const interviewFactor = Math.min(100, progress.interviewSessionsCompleted * 12);
  const streakFactor = Math.min(100, progress.currentStreak * 8);

  const weighted =
    accuracy * 0.35 + codingFactor * 0.3 + interviewFactor * 0.2 + streakFactor * 0.15;
  return Math.round(Math.min(100, Math.max(0, weighted)));
}

export async function getRecommendedTopics(user, progress) {
  const completedIds = progress.completedTopicIds || [];
  const roleKeywords = {
    'MERN Stack Developer': ['javascript', 'react', 'node', 'express', 'mongodb'],
    'Frontend Developer': ['javascript', 'react'],
    'Backend Developer': ['node', 'express', 'mongodb', 'dbms'],
    'Software Engineer': ['dbms', 'os', 'cn', 'oop', 'javascript'],
  };

  const preferredSlugs = roleKeywords[user.targetRole] || roleKeywords['MERN Stack Developer'];
  const preferredSubjects = await Subject.find({
    slug: { $in: preferredSlugs },
    isPublished: true,
  })
    .select('_id name slug category')
    .lean();

  const subjectIds = preferredSubjects.map((s) => s._id);
  const filter = {
    isPublished: true,
    _id: { $nin: completedIds },
    ...(subjectIds.length > 0 ? { subject: { $in: subjectIds } } : {}),
  };

  const topics = await Topic.find(filter)
    .populate('subject', 'name slug category')
    .sort({ order: 1 })
    .limit(4)
    .select('title slug difficulty estimatedMinutes summary subject')
    .lean();

  if (topics.length > 0) {
    return topics.map((t) => ({
      id: t._id,
      title: t.title,
      subjectName: t.subject?.name || 'Core Module',
      category: t.subject?.category || 'MERN Stack',
      difficulty: t.difficulty,
      estimatedMinutes: t.estimatedMinutes,
      summary: t.summary,
      path: `/learn/${t.subject?.slug || 'module'}/${t.slug}`,
    }));
  }

  // Fallback curated recommendations before Phase 2 full topic catalog is seeded
  return [
    {
      id: 'rec-event-loop',
      title: 'JavaScript Event Loop & Microtasks',
      subjectName: 'JavaScript',
      category: 'MERN Stack',
      difficulty: 'Intermediate',
      estimatedMinutes: 20,
      summary: 'Master call stack, callback queue, microtask queue, and Promise execution order.',
      path: '/learn',
    },
    {
      id: 'rec-react-hooks',
      title: 'React Hooks & Reconciliation Deep Dive',
      subjectName: 'React.js',
      category: 'MERN Stack',
      difficulty: 'Intermediate',
      estimatedMinutes: 25,
      summary: 'Understand useEffect cleanup, memoization with useMemo/useCallback, and Virtual DOM diffing.',
      path: '/learn',
    },
    {
      id: 'rec-dbms-acid',
      title: 'ACID Properties, Normalization & Indexing',
      subjectName: 'DBMS',
      category: 'CS Fundamentals',
      difficulty: 'Beginner',
      estimatedMinutes: 18,
      summary: 'Essential placement topics covering 1NF–BCNF, B-Tree indexes, and transaction isolation.',
      path: '/learn',
    },
    {
      id: 'rec-express-jwt',
      title: 'Express Middleware & JWT Auth Lifecycle',
      subjectName: 'Express.js',
      category: 'MERN Stack',
      difficulty: 'Intermediate',
      estimatedMinutes: 20,
      summary: 'Design secure req/res pipelines, error handlers, and role-based access middleware.',
      path: '/learn',
    },
  ];
}

export async function getDashboardOverview(user) {
  const [progress, dailyGoal, recentActivities] = await Promise.all([
    ensureUserProgress(user._id),
    ensureTodayGoal(user._id),
    Activity.find({ user: user._id }).sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  const weekDates = getLastNDates(7);
  const twoWeekDates = getLastNDates(14);

  const activitiesInRange = await Activity.find({
    user: user._id,
    date: { $gte: twoWeekDates[0] },
  })
    .sort({ date: 1 })
    .lean();

  const dailyBuckets = new Map();
  twoWeekDates.forEach((d) => {
    dailyBuckets.set(d, {
      date: d,
      questions: 0,
      coding: 0,
      topics: 0,
      interviews: 0,
      points: 0,
    });
  });

  activitiesInRange.forEach((act) => {
    const bucket = dailyBuckets.get(act.date);
    if (!bucket) return;
    bucket.points += act.points || 0;
    if (act.type === 'QUIZ_COMPLETED') {
      bucket.questions += Number(act.metadata?.questionsCount || 10);
    } else if (act.type === 'CODING_SOLVED' || act.type === 'CODING_ATTEMPTED') {
      bucket.coding += 1;
    } else if (act.type === 'TOPIC_COMPLETED') {
      bucket.topics += 1;
    } else if (act.type === 'INTERVIEW_COMPLETED') {
      bucket.interviews += 1;
    }
  });

  const weeklyActivity = weekDates.map((d) => {
    const bucket = dailyBuckets.get(d);
    const label = new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    });
    return {
      day: label,
      date: d,
      questions: bucket.questions,
      coding: bucket.coding,
      topics: bucket.topics,
      points: bucket.points,
    };
  });

  const baseScore = progress.preparationScore || computePreparationScore(progress);
  let cumulative = Math.max(0, baseScore - 22);
  const progressOverTime = twoWeekDates
    .filter((_, idx) => idx % 2 === 1 || idx === twoWeekDates.length - 1)
    .map((d) => {
      const bucket = dailyBuckets.get(d);
      const boost = Math.min(6, Math.round((bucket?.points || 0) / 15));
      cumulative = Math.min(100, cumulative + boost);
      const label = new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      return {
        label,
        date: d,
        score: cumulative,
        accuracy:
          progress.totalQuestionsAttempted > 0
            ? Math.round(
                (progress.totalCorrectAnswers / progress.totalQuestionsAttempted) * 100
              )
            : 0,
      };
    });

  const recommendedTopics = await getRecommendedTopics(user, progress);

  const accuracyPct =
    progress.totalQuestionsAttempted > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalQuestionsAttempted) * 100)
      : 0;

  return {
    metrics: {
      preparationScore: baseScore,
      totalQuestionsAttempted: progress.totalQuestionsAttempted,
      totalCorrectAnswers: progress.totalCorrectAnswers,
      accuracyPercentage: accuracyPct,
      codingProblemsSolved: progress.codingProblemsSolved,
      interviewSessionsCompleted: progress.interviewSessionsCompleted,
      currentStreak: progress.currentStreak,
      longestStreak: progress.longestStreak,
    },
    dailyGoal,
    weeklyActivity,
    progressOverTime,
    recentActivities,
    weakAreas: progress.weakAreas,
    recommendedTopics,
  };
}
