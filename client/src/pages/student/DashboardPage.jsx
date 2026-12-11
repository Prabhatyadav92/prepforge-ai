import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CheckCircle2,
  Code2,
  Bot,
  Flame,
  Target,
  HelpCircle,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchDashboardOverview,
  updateDailyTargets,
} from '../../features/dashboard/dashboardSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import WeeklyActivityChart from '../../components/charts/WeeklyActivityChart.jsx';
import ProgressTrendChart from '../../components/charts/ProgressTrendChart.jsx';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { overview, loading, updatingTargets, error } = useSelector(
    (state) => state.dashboard
  );

  const [editingTargets, setEditingTargets] = useState(false);
  const [targetForm, setTargetForm] = useState({
    questionsTarget: 10,
    codingTarget: 2,
    revisionTarget: 2,
    interviewTarget: 1,
  });

  useEffect(() => {
    dispatch(fetchDashboardOverview());
  }, [dispatch]);

  useEffect(() => {
    if (overview?.dailyGoal?.targets) {
      setTargetForm(overview.dailyGoal.targets);
    }
  }, [overview]);

  const handleSaveTargets = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      updateDailyTargets({
        questionsTarget: Number(targetForm.questionsTarget),
        codingTarget: Number(targetForm.codingTarget),
        revisionTarget: Number(targetForm.revisionTarget),
        interviewTarget: Number(targetForm.interviewTarget),
      })
    );
    if (updateDailyTargets.fulfilled.match(res)) {
      toast.success('Daily study goals updated.');
      setEditingTargets(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error && !overview) {
    return (
      <ErrorState
        title="Unable to load your dashboard"
        message={error}
        onRetry={() => dispatch(fetchDashboardOverview())}
      />
    );
  }

  const metrics = overview?.metrics || {};
  const dailyGoal = overview?.dailyGoal || {};
  const weeklyActivity = overview?.weeklyActivity || [];
  const progressOverTime = overview?.progressOverTime || [];
  const recentActivities = overview?.recentActivities || [];
  const weakAreas = overview?.weakAreas || [];
  const recommendedTopics = overview?.recommendedTopics || [];

  const statCards = [
    {
      label: 'Questions Attempted',
      value: metrics.totalQuestionsAttempted ?? 0,
      sub: `${metrics.accuracyPercentage ?? 0}% overall accuracy`,
      icon: HelpCircle,
      accent: 'text-brand-purple bg-theme-lavender',
    },
    {
      label: 'Correct Answers',
      value: metrics.totalCorrectAnswers ?? 0,
      sub: 'Verified MCQ & mock responses',
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Coding Problems Solved',
      value: metrics.codingProblemsSolved ?? 0,
      sub: 'DSA & JS challenges passed',
      icon: Code2,
      accent: 'text-indigo-700 bg-indigo-50',
    },
    {
      label: 'AI Mock Interviews',
      value: metrics.interviewSessionsCompleted ?? 0,
      sub: 'Evaluated sessions completed',
      icon: Bot,
      accent: 'text-brand-secondary bg-theme-softPurple',
    },
    {
      label: 'Current Streak',
      value: `${metrics.currentStreak ?? 0} days`,
      sub: `Best streak: ${metrics.longestStreak ?? 0} days`,
      icon: Flame,
      accent: 'text-amber-600 bg-amber-50',
    },
  ];

  const goalBars = [
    {
      label: 'MCQs Solved',
      done: dailyGoal.progress?.questionsDone ?? 0,
      target: dailyGoal.targets?.questionsTarget ?? 10,
    },
    {
      label: 'Coding Challenges',
      done: dailyGoal.progress?.codingDone ?? 0,
      target: dailyGoal.targets?.codingTarget ?? 2,
    },
    {
      label: 'Topics Revised',
      done: dailyGoal.progress?.revisionDone ?? 0,
      target: dailyGoal.targets?.revisionTarget ?? 2,
    },
    {
      label: 'Mock Interviews',
      done: dailyGoal.progress?.interviewDone ?? 0,
      target: dailyGoal.targets?.interviewTarget ?? 1,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header & Overall Preparation Score */}
      <Card className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="purple">{user?.targetRole || 'MERN Stack Developer'}</Badge>
            {user?.collegeName && (
              <Badge tone="neutral">
                {user.collegeName} &bull; {user.graduationYear}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-theme-text">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Developer'}
          </h1>
          <p className="max-w-2xl text-sm text-theme-muted">
            Stay consistent with your daily targets across MERN Stack modules, timed placement mocks, and AI interview simulations.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4 rounded-xl border border-theme-border bg-theme-softPurple px-5 py-4">
          <div>
            <p className="text-xs font-medium text-theme-muted">Overall Prep Score</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold text-theme-text">
                {metrics.preparationScore ?? 0}
              </span>
              <span className="text-xs text-theme-muted">/ 100</span>
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-soft">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </Card>

      {/* 5 Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map(({ label, value, sub, icon: Icon, accent }) => (
          <Card key={label} padding="p-4" className="flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-theme-muted">{label}</span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold text-theme-text">{value}</p>
              <p className="mt-1 text-[11px] text-theme-muted">{sub}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-theme-text">Weekly Preparation Activity</h2>
              <p className="text-xs text-theme-muted">
                MCQs, coding problems, and topics completed over the last 7 days
              </p>
            </div>
            <Badge tone="blue">7 Days</Badge>
          </div>
          {weeklyActivity.some((d) => d.questions > 0 || d.coding > 0 || d.topics > 0) ? (
            <WeeklyActivityChart data={weeklyActivity} />
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No weekly activity yet"
              description="Complete a topic, MCQ quiz, or coding problem to see your 7-day preparation chart."
            />
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-theme-text">Progress Over Time</h2>
              <p className="text-xs text-theme-muted">
                Readiness trajectory across recent preparation sessions
              </p>
            </div>
            <Badge tone="purple">Readiness %</Badge>
          </div>
          {progressOverTime.length > 0 ? (
            <ProgressTrendChart data={progressOverTime} />
          ) : (
            <EmptyState
              icon={Target}
              title="Progress trend initializing"
              description="Your score curve will update automatically as you complete practice sessions."
            />
          )}
        </Card>
      </div>

      {/* Daily Goals + Weak Areas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-brand-purple" />
              <h2 className="text-sm font-semibold text-theme-text">Daily Preparation Goals</h2>
            </div>
            <button
              type="button"
              onClick={() => setEditingTargets((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-theme-border bg-theme-softPurple px-2.5 py-1 text-xs font-medium text-brand-purple hover:bg-theme-lavender"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {editingTargets ? 'Cancel' : 'Edit Targets'}
            </button>
          </div>

          {editingTargets && (
            <form
              onSubmit={handleSaveTargets}
              className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-theme-border bg-theme-softPurple/70 p-3.5 sm:grid-cols-4"
            >
              {[
                { key: 'questionsTarget', label: 'MCQs / day' },
                { key: 'codingTarget', label: 'Coding / day' },
                { key: 'revisionTarget', label: 'Topics / day' },
                { key: 'interviewTarget', label: 'Interviews / day' },
              ].map((item) => (
                <label key={item.key} className="space-y-1 text-xs text-theme-muted">
                  <span>{item.label}</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={targetForm[item.key]}
                    onChange={(e) =>
                      setTargetForm((prev) => ({ ...prev, [item.key]: e.target.value }))
                    }
                    className="w-full rounded-md border border-theme-border bg-white px-2.5 py-1.5 text-xs text-theme-text focus:border-brand-purple focus:outline-none"
                  />
                </label>
              ))}
              <div className="col-span-2 flex justify-end sm:col-span-4">
                <Button type="submit" size="sm" loading={updatingTargets}>
                  Save Daily Targets
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {goalBars.map((goal) => {
              const safeTarget = Math.max(1, goal.target);
              const pct = Math.min(100, Math.round((goal.done / safeTarget) * 100));
              return (
                <div
                  key={goal.label}
                  className="rounded-lg border border-theme-border bg-theme-softPurple/50 p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-theme-text">{goal.label}</span>
                    <span className="font-mono text-theme-muted">
                      {goal.done}/{goal.target}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-theme-lavender">
                    <div
                      className="h-full rounded-full bg-accent-gradient transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 space-y-2">
            {(dailyGoal.recommendedTasks || []).map((task) => (
              <Link
                key={task.id}
                to={task.targetPath || '/learn'}
                className="flex items-center justify-between rounded-lg border border-theme-border bg-white px-3.5 py-2.5 transition-colors hover:border-brand-secondary/50 hover:bg-theme-softPurple/50"
              >
                <div>
                  <p className="text-xs font-medium text-theme-text">{task.title}</p>
                  <p className="text-[11px] text-theme-muted">{task.subtitle}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-theme-muted" />
              </Link>
            ))}
          </div>
        </Card>

        {/* Identified Weak Areas */}
        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-semibold text-theme-text">Identified Weak Areas</h2>
            </div>
            <Badge tone="warning">Focus</Badge>
          </div>

          {weakAreas.length > 0 ? (
            <div className="space-y-3">
              {weakAreas.map((area) => (
                <div
                  key={area.topicTitle}
                  className="rounded-lg border border-theme-border bg-theme-softPurple/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-theme-text">
                        {area.topicTitle}
                      </p>
                      <p className="mt-0.5 text-[11px] text-theme-muted">
                        {area.subjectName} &bull; {area.attempts} attempts
                      </p>
                    </div>
                    <Badge tone={area.accuracy < 55 ? 'danger' : 'warning'}>
                      {area.accuracy}% acc
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex justify-end">
                    <Link
                      to="/quizzes"
                      className="text-[11px] font-medium text-brand-purple hover:text-brand-purpleHover"
                    >
                      Practice targeted quiz &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title="No weak areas flagged yet"
              description="Take an MCQ quiz or placement mock so PrepForge AI can pinpoint topics to reinforce."
              action={
                <Link to="/quizzes">
                  <Button size="sm" variant="secondary">
                    Start Quick Quiz
                  </Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>

      {/* Recommended Topics & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-theme-text">Recommended Topics</h2>
              <p className="text-xs text-theme-muted">
                Curated for your {user?.targetRole || 'target'} track
              </p>
            </div>
            <Link to="/learn" className="text-xs font-medium text-brand-purple hover:text-brand-purpleHover">
              Browse all &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {recommendedTopics.map((topic) => (
              <Link
                key={topic.id}
                to={topic.path || '/learn'}
                className="group flex flex-col justify-between rounded-xl border border-theme-border bg-theme-softPurple/40 p-4 transition-colors hover:border-brand-secondary/50 hover:bg-theme-softPurple"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="blue">{topic.subjectName}</Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-theme-muted">
                      <Clock className="h-3 w-3" />
                      {topic.estimatedMinutes}m
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-theme-text group-hover:text-brand-purple">
                    {topic.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-theme-muted">
                    {topic.summary}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-theme-muted">
                  <span>{topic.difficulty}</span>
                  <span className="font-medium text-brand-purple">Study module &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-theme-text">Recent Activity</h2>
            <span className="text-xs text-theme-muted">Latest updates</span>
          </div>

          {recentActivities.length > 0 ? (
            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-theme-border bg-theme-softPurple/40 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-theme-text">{act.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-theme-muted">
                      {act.description || act.date}
                    </p>
                  </div>
                  <Badge tone="purple">+{act.points} XP</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Your completed quizzes, coding submissions, and topic revisions will appear here."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
