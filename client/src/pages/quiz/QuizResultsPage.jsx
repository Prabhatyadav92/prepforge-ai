import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  Target,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Printer,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { fetchAttempt } from '../../features/quiz/quizSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import CodeBlock from '../../components/learning/CodeBlock.jsx';

export default function QuizResultsPage() {
  const { attemptId } = useParams();
  const dispatch = useDispatch();
  const { activeAttempt, loadingAttempt, error } = useSelector((state) => state.quiz);

  const [reviewFilter, setReviewFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchAttempt(attemptId));
  }, [dispatch, attemptId]);

  const markedSet = useMemo(
    () => new Set((activeAttempt?.markedForReview || []).map(String)),
    [activeAttempt?.markedForReview]
  );

  const filteredQuestions = useMemo(() => {
    const list = activeAttempt?.questions || [];
    if (reviewFilter === 'incorrect') {
      return list.filter((q) => !q.isCorrect);
    }
    if (reviewFilter === 'marked') {
      return list.filter((q) => markedSet.has(String(q._id)));
    }
    return list;
  }, [activeAttempt?.questions, markedSet, reviewFilter]);

  if (loadingAttempt && !activeAttempt) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (error || !activeAttempt) {
    return (
      <ErrorState
        title="Could not load results"
        message={error || 'Attempt not found.'}
        onRetry={() => dispatch(fetchAttempt(attemptId))}
      />
    );
  }

  const mins = Math.floor((activeAttempt.timeTakenSeconds || 0) / 60);
  const secs = (activeAttempt.timeTakenSeconds || 0) % 60;
  const formattedTime = `${mins}m ${secs}s`;

  const chartData = (activeAttempt.topicBreakdown || []).map((t) => ({
    name: t.topicTitle?.length > 18 ? `${t.topicTitle.slice(0, 18)}…` : t.topicTitle,
    accuracy: t.accuracy,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Quiz Builder
        </Link>
        <div className="flex items-center gap-2">
          <Badge tone={activeAttempt.mode === 'placement-mock' ? 'purple' : 'blue'}>
            {activeAttempt.mode === 'placement-mock' ? 'Placement Mock Report' : 'Practice Report'}
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            className="no-print"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Summary Banner */}
      <Card className="grid grid-cols-1 gap-6 md:grid-cols-5">
        <div className="md:col-span-2">
          <p className="text-xs text-theme-muted">{activeAttempt.quiz?.title}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-theme-text">
              {activeAttempt.accuracy}%
            </span>
            <span className="text-xs text-theme-muted">accuracy</span>
          </div>
          <p className="mt-1 text-xs text-theme-muted">
            Score: <span className="font-semibold text-theme-text">{activeAttempt.score}</span> /{' '}
            {activeAttempt.maxScore}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:col-span-3">
          <div className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-3">
            <div className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" /> Correct
            </div>
            <p className="mt-1.5 text-xl font-bold text-theme-text">
              {activeAttempt.correctCount}
            </p>
          </div>
          <div className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-3">
            <div className="flex items-center gap-1.5 text-xs text-rose-600">
              <XCircle className="h-3.5 w-3.5" /> Incorrect
            </div>
            <p className="mt-1.5 text-xl font-bold text-theme-text">
              {activeAttempt.incorrectCount}
            </p>
          </div>
          <div className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-3">
            <div className="flex items-center gap-1.5 text-xs text-theme-muted">
              <MinusCircle className="h-3.5 w-3.5" /> Skipped
            </div>
            <p className="mt-1.5 text-xl font-bold text-theme-text">
              {activeAttempt.unattemptedCount}
            </p>
          </div>
          <div className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-3">
            <div className="flex items-center gap-1.5 text-xs text-brand-purple">
              <Clock className="h-3.5 w-3.5" /> Time Taken
            </div>
            <p className="mt-1.5 text-xl font-bold text-theme-text">{formattedTime}</p>
          </div>
        </div>
      </Card>

      {/* Topic Breakdown Chart + Weak Topics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-brand-purple" />
            <h2 className="text-sm font-semibold text-theme-text">
              Topic-Wise Accuracy Breakdown
            </h2>
          </div>

          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B0F19',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="accuracy" name="Accuracy %" fill="#7C3AED" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-theme-muted">No topic breakdown available.</p>
          )}
        </Card>

        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-theme-text">
              Weak-Topic Identification
            </h2>
          </div>

          {activeAttempt.weakTopics?.length > 0 ? (
            <div className="space-y-3">
              {activeAttempt.weakTopics.map((wt) => (
                <div
                  key={wt.topicTitle}
                  className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-theme-text">{wt.topicTitle}</p>
                    <p className="text-[11px] text-theme-muted">
                      {wt.subjectName} &bull; {wt.accuracy}% accuracy
                    </p>
                  </div>
                  {wt.subjectSlug && wt.topicSlug && (
                    <Link to={`/learn/${wt.subjectSlug}/${wt.topicSlug}`}>
                      <Button size="sm" variant="secondary">
                        <BookOpen className="h-3.5 w-3.5" />
                        Revise
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-800">
              Great work! You scored 70%+ across every topic in this assessment.
            </div>
          )}
        </Card>
      </div>

      {/* Detailed Question-by-Question Review */}
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-theme-text">
            Detailed Explanations & Review
          </h2>
          <div className="flex gap-2">
            {[
              { id: 'all', label: `All (${activeAttempt.questions?.length || 0})` },
              { id: 'incorrect', label: 'Incorrect / Skipped' },
              { id: 'marked', label: `Marked (${markedSet.size})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  reviewFilter === tab.id
                    ? 'bg-brand-purple text-white'
                    : 'border border-theme-border bg-theme-softPurple/60 text-theme-muted hover:text-theme-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => (
            <div
              key={q._id}
              className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-5"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-theme-muted">#{idx + 1}</span>
                  {q.isCorrect ? (
                    <Badge tone="success">Correct</Badge>
                  ) : (
                    <Badge tone="danger">
                      {q.selectedOptions?.length ? 'Incorrect' : 'Unattempted'}
                    </Badge>
                  )}
                  {q.topic?.title && <Badge tone="neutral">{q.topic.title}</Badge>}
                </div>
                <span className="text-xs text-theme-muted">
                  Your answer:{' '}
                  <span className="font-mono text-theme-text">
                    {q.selectedOptions?.length ? q.selectedOptions.join(', ') : '—'}
                  </span>{' '}
                  &bull; Correct:{' '}
                  <span className="font-mono text-emerald-700">
                    {q.correctAnswers?.join(', ')}
                  </span>
                </span>
              </div>

              <p className="text-sm font-medium text-theme-text">{q.prompt}</p>

              {q.codeSnippet && (
                <div className="mt-3">
                  <CodeBlock code={q.codeSnippet} language="javascript" />
                </div>
              )}

              {q.explanation && (
                <div className="mt-3 rounded-lg border border-theme-border bg-white p-3 text-xs leading-relaxed text-theme-text/80">
                  <span className="font-semibold text-theme-text">Explanation: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
