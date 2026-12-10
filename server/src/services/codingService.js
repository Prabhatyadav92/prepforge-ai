import CodingProblem from '../models/CodingProblem.js';
import CodingSubmission from '../models/CodingSubmission.js';
import ApiError from '../utils/ApiError.js';
import { paginate } from '../utils/paginate.js';
import { executeInSandbox } from './executionService.js';
import {
  computePreparationScore,
  ensureTodayGoal,
  ensureUserProgress,
  logActivity,
} from './progressService.js';

export async function listCodingProblems(userId, query = {}) {
  const progress = await ensureUserProgress(userId);
  const solvedSet = new Set((progress.solvedProblemIds || []).map(String));

  const filter = { isPublished: true };
  if (query.category && query.category !== 'All') {
    filter.category = query.category;
  }
  if (query.difficulty && query.difficulty !== 'All') {
    filter.difficulty = query.difficulty;
  }
  if (query.search?.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }
  if (query.status === 'solved') {
    filter._id = { $in: progress.solvedProblemIds || [] };
  } else if (query.status === 'unsolved') {
    filter._id = { $nin: progress.solvedProblemIds || [] };
  }

  const [paginated, catAgg, totalPublished] = await Promise.all([
    paginate(CodingProblem, filter, {
      page: query.page || 1,
      limit: query.limit || 25,
      sort: { difficulty: 1, createdAt: 1 },
      select: 'title slug difficulty category totalSubmissions totalAccepted createdAt',
    }),
    CodingProblem.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    CodingProblem.countDocuments({ isPublished: true }),
  ]);

  const categoryCounts = {};
  catAgg.forEach((c) => {
    categoryCounts[c._id] = c.count;
  });

  const problems = paginated.items.map((p) => {
    const acceptanceRate =
      p.totalSubmissions > 0
        ? Math.round((p.totalAccepted / p.totalSubmissions) * 100)
        : 0;
    return {
      ...p,
      isSolved: solvedSet.has(String(p._id)),
      acceptanceRate,
    };
  });

  return {
    problems,
    pagination: paginated.pagination,
    stats: {
      totalSolved: solvedSet.size,
      totalPublished,
      categoryCounts,
    },
  };
}

export async function getCodingProblemBySlug(userId, slug) {
  const [problem, progress] = await Promise.all([
    CodingProblem.findOne({ slug, isPublished: true }).lean(),
    ensureUserProgress(userId),
  ]);

  if (!problem) {
    throw new ApiError(404, `Coding problem "${slug}" not found.`);
  }

  const isSolved = (progress.solvedProblemIds || []).some(
    (id) => String(id) === String(problem._id)
  );

  const visibleTestCases = (problem.testCases || [])
    .filter((tc) => !tc.isHidden)
    .map((tc, index) => ({
      index,
      displayInput: tc.displayInput,
      displayExpected: tc.displayExpected,
    }));

  const acceptanceRate =
    problem.totalSubmissions > 0
      ? Math.round((problem.totalAccepted / problem.totalSubmissions) * 100)
      : 0;

  return {
    problem: {
      _id: problem._id,
      title: problem.title,
      slug: problem.slug,
      description: problem.description,
      difficulty: problem.difficulty,
      category: problem.category,
      functionName: problem.functionName,
      constraints: problem.constraints,
      examples: problem.examples,
      starterCode: problem.starterCode,
      hints: problem.hints,
      editorialSolution: problem.editorialSolution,
      totalSubmissions: problem.totalSubmissions,
      totalAccepted: problem.totalAccepted,
      acceptanceRate,
      visibleTestCases,
      totalTestCases: problem.testCases?.length || 0,
      isSolved,
    },
  };
}

export async function runProblemCode(slug, { language, code }) {
  const problem = await CodingProblem.findOne({ slug, isPublished: true }).lean();
  if (!problem) throw new ApiError(404, 'Coding problem not found.');

  const visibleCases = (problem.testCases || []).filter((tc) => !tc.isHidden);
  if (visibleCases.length === 0) {
    throw new ApiError(400, 'No visible sample test cases configured.');
  }

  try {
    const result = await executeInSandbox({
      language,
      code,
      functionName: problem.functionName,
      testCases: visibleCases,
    });
    return {
      isSampleRun: true,
      ...result,
    };
  } catch (err) {
    throw new ApiError(
      503,
      `Sandboxed execution service is currently unreachable (${err.message}). Configure SANDBOX_API_URL or run a local Piston/Judge0 container.`
    );
  }
}

export async function submitProblemCode(userId, slug, { language, code }) {
  const problem = await CodingProblem.findOne({ slug, isPublished: true });
  if (!problem) throw new ApiError(404, 'Coding problem not found.');

  const allCases = problem.testCases || [];
  let execResult;
  try {
    execResult = await executeInSandbox({
      language,
      code,
      functionName: problem.functionName,
      testCases: allCases,
    });
  } catch (err) {
    const failedSub = await CodingSubmission.create({
      user: userId,
      problem: problem._id,
      language,
      code,
      status: 'Sandbox Unavailable',
      executionResult: {
        passedCount: 0,
        totalCount: allCases.length,
        stderr: err.message,
      },
    });
    throw new ApiError(
      503,
      `Sandboxed execution service is unreachable (${err.message}). Submission recorded as Sandbox Unavailable (id: ${failedSub._id}).`
    );
  }

  const submission = await CodingSubmission.create({
    user: userId,
    problem: problem._id,
    language,
    code,
    status: execResult.status,
    executionResult: {
      passedCount: execResult.passedCount,
      totalCount: execResult.totalCount,
      runtimeMs: execResult.runtimeMs,
      stdout: execResult.stdout,
      stderr: execResult.stderr,
      testCaseResults: execResult.testCaseResults,
    },
  });

  problem.totalSubmissions += 1;
  if (execResult.status === 'Accepted') {
    problem.totalAccepted += 1;
  }
  await problem.save();

  const progress = await ensureUserProgress(userId);
  const alreadySolved = progress.solvedProblemIds.some(
    (id) => String(id) === String(problem._id)
  );

  if (execResult.status === 'Accepted') {
    if (!alreadySolved) {
      progress.solvedProblemIds.push(problem._id);
      progress.codingProblemsSolved = progress.solvedProblemIds.length;
      progress.preparationScore = computePreparationScore(progress);
      await progress.save();
    }

    const goal = await ensureTodayGoal(userId);
    goal.progress.codingDone += 1;
    const codingTask = goal.recommendedTasks.find((t) => t.kind === 'coding');
    if (codingTask && goal.progress.codingDone >= goal.targets.codingTarget) {
      codingTask.completed = true;
    }
    await goal.save();

    await logActivity({
      userId,
      type: 'CODING_SOLVED',
      title: `Solved: ${problem.title}`,
      description: `Passed ${execResult.passedCount}/${execResult.totalCount} test cases in ${language}`,
      points: problem.difficulty === 'Hard' ? 45 : problem.difficulty === 'Medium' ? 35 : 25,
      metadata: { problemId: problem._id, difficulty: problem.difficulty },
    });
  } else {
    await logActivity({
      userId,
      type: 'CODING_ATTEMPTED',
      title: `Attempted: ${problem.title}`,
      description: `${execResult.status} (${execResult.passedCount}/${execResult.totalCount} passed)`,
      points: 5,
      metadata: { problemId: problem._id },
    });
  }

  return {
    submission,
    isSolved: execResult.status === 'Accepted' || alreadySolved,
  };
}

export async function listProblemSubmissions(userId, slug, query = {}) {
  const problem = await CodingProblem.findOne({ slug }).select('_id').lean();
  if (!problem) throw new ApiError(404, 'Coding problem not found.');

  return paginate(
    CodingSubmission,
    { user: userId, problem: problem._id },
    {
      page: query.page || 1,
      limit: query.limit || 15,
      sort: { createdAt: -1 },
      select: 'language status executionResult.passedCount executionResult.totalCount executionResult.runtimeMs code submittedAt createdAt',
    }
  );
}
