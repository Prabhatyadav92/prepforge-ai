import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bot,
  Play,
  Clock,
  Sparkles,
  ArrowRight,
  History,
  Mic,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchInterviewSessions,
  startInterviewSession,
} from '../../features/interview/interviewSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const CATEGORIES = [
  { id: 'JS', desc: 'Scope, closures, async event loop & prototypes' },
  { id: 'React', desc: 'Hooks, reconciliation, state & optimization' },
  { id: 'Node', desc: 'Libuv event loop, streams, buffers & perf' },
  { id: 'Express', desc: 'Middleware lifecycle, REST, JWT & security' },
  { id: 'MongoDB', desc: 'Schema design, indexing, aggregation & ACID' },
  { id: 'Full-Stack MERN', desc: 'End-to-end architecture & integration' },
  { id: 'DBMS', desc: 'Normalization, SQL joins, ACID & indexing' },
  { id: 'OS', desc: 'Processes, threads, scheduling & virtual memory' },
  { id: 'CN', desc: 'OSI, TCP/UDP, HTTP/TLS, DNS & WebSockets' },
  { id: 'OOP', desc: '4 Pillars, polymorphism & SOLID design' },
  { id: 'HR', desc: 'Behavioral, project deep-dive & teamwork' },
];

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const DURATIONS = [
  { value: 10, label: '10 min (4 Qs)' },
  { value: 15, label: '15 min (5 Qs)' },
  { value: 25, label: '25 min (7 Qs)' },
];

export default function InterviewSetupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { sessions, loadingList, starting } = useSelector((state) => state.interview);

  const [category, setCategory] = useState('Full-Stack MERN');
  const [difficulty, setDifficulty] = useState('Medium');
  const [durationMinutes, setDurationMinutes] = useState(15);

  useEffect(() => {
    dispatch(fetchInterviewSessions());
  }, [dispatch]);

  const handleStart = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      startInterviewSession({ category, difficulty, durationMinutes })
    );
    if (startInterviewSession.fulfilled.match(res)) {
      toast.success('AI Interviewer is ready!');
      navigate(`/interviews/${res.payload._id}`);
    } else {
      toast.error(res.payload || 'Could not start interview session');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">AI Mock Interviewer</h1>
          <p className="mt-1 text-xs text-theme-muted">
            Practice adaptive 1-on-1 technical & HR interviews with text or voice-to-text responses and structured evaluation reports.
          </p>
        </div>
        <Badge tone="purple">
          <Mic className="h-3 w-3" />
          Voice & Text Enabled
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Configuration Panel */}
        <Card className="lg:col-span-7">
          <form onSubmit={handleStart} className="space-y-5">
            <div>
              <label className="mb-2.5 block text-xs font-medium text-theme-text/80">
                Select Interview Category
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      category === cat.id
                        ? 'border-brand-purple bg-brand-purpleSoft'
                        : 'border-theme-border bg-theme-softPurple/50 hover:border-theme-border'
                    }`}
                  >
                    <p className="text-xs font-semibold text-theme-text">{cat.id}</p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-theme-muted">
                      {cat.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-theme-text/80">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                        difficulty === diff
                          ? 'border-brand-purple bg-brand-purple text-white'
                          : 'border-theme-border bg-theme-softPurple/60 text-theme-text/80 hover:border-theme-border'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-theme-text/80">
                  Session Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DURATIONS.map((dur) => (
                    <button
                      key={dur.value}
                      type="button"
                      onClick={() => setDurationMinutes(dur.value)}
                      className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                        durationMinutes === dur.value
                          ? 'border-indigo-200 bg-brand-blueSoft text-blue-200'
                          : 'border-theme-border bg-theme-softPurple/60 text-theme-text/80 hover:border-theme-border'
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 px-4 py-3 text-xs text-theme-muted sm:flex-row sm:items-center">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-brand-purple" />
                One adaptive question at a time with instant follow-ups
              </span>
              <Button type="submit" loading={starting}>
                <Play className="h-3.5 w-3.5" />
                Start Mock Interview
              </Button>
            </div>
          </form>
        </Card>

        {/* Past Interview Sessions */}
        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-brand-secondary" />
              <h2 className="text-sm font-semibold text-theme-text">
                Past Interview Sessions
              </h2>
            </div>
            <span className="text-xs text-theme-muted">Persisted in MongoDB</span>
          </div>

          {loadingList && sessions.length === 0 ? (
            <div className="space-y-3">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : sessions.length === 0 ? (
            <EmptyState
              icon={Bot}
              title="No mock interviews completed yet"
              description="Configure a category and difficulty on the left to launch your first AI technical interview."
            />
          ) : (
            <div className="space-y-2.5">
              {sessions.map((sess) => {
                const isDone = sess.status === 'completed';
                const targetUrl = isDone
                  ? `/interviews/${sess._id}/report`
                  : `/interviews/${sess._id}`;

                return (
                  <Link
                    key={sess._id}
                    to={targetUrl}
                    className="flex items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 p-3.5 transition-colors hover:border-brand-secondary/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="purple">{sess.category}</Badge>
                        <Badge
                          tone={
                            sess.difficulty === 'Easy'
                              ? 'success'
                              : sess.difficulty === 'Hard'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {sess.difficulty}
                        </Badge>
                        {!isDone && <Badge tone="blue">Active</Badge>}
                      </div>
                      <p className="mt-1.5 flex items-center gap-2 text-xs text-theme-text/80">
                        <Clock className="h-3.5 w-3.5 text-theme-muted" />
                        {sess.durationMinutes} min &bull;{' '}
                        {isDone
                          ? `Score: ${sess.evaluationScores?.overallScore ?? 0}/100`
                          : `Turn ${sess.currentTurnIndex}/${sess.maxQuestions}`}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-theme-muted" />
                  </Link>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
