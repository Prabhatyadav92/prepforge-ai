import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Play,
  Clock,
  CheckSquare,
  Trophy,
  Sparkles,
  ArrowRight,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchQuizHistory,
  fetchQuizMeta,
  generateQuiz,
} from '../../features/quiz/quizSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Select from '../../components/common/Select.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const QUESTION_COUNTS = [10, 20, 30, 50];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export default function QuizBuilderPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { meta, history, loadingMeta, generating } = useSelector(
    (state) => state.quiz
  );

  const [mode, setMode] = useState('practice');
  const [scope, setScope] = useState('random');
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [questionCount, setQuestionCount] = useState(10);

  useEffect(() => {
    dispatch(fetchQuizMeta());
    dispatch(fetchQuizHistory());
  }, [dispatch]);

  const subjects = meta?.subjects || [];
  const topics = meta?.topics || [];

  const filteredTopics = useMemo(() => {
    if (!subjectId) return topics;
    return topics.filter((t) => String(t.subject) === String(subjectId));
  }, [topics, subjectId]);

  useEffect(() => {
    if (subjects.length > 0 && !subjectId) {
      setSubjectId(subjects[0]._id);
    }
  }, [subjects, subjectId]);

  useEffect(() => {
    if (filteredTopics.length > 0) {
      setTopicId(filteredTopics[0]._id);
    } else {
      setTopicId('');
    }
  }, [filteredTopics]);

  const handleStartQuiz = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      generateQuiz({
        mode,
        scope,
        subjectId: scope === 'subject' || scope === 'topic' ? subjectId : null,
        topicId: scope === 'topic' ? topicId : null,
        difficulty,
        questionCount,
      })
    );

    if (generateQuiz.fulfilled.match(res)) {
      toast.success('Assessment ready! Timer started.');
      navigate(`/quizzes/attempts/${res.payload.attemptId}`);
    } else {
      toast.error(res.payload || 'Could not generate quiz');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">
            MCQ Practice & Placement Mock Engine
          </h1>
          <p className="mt-1 text-xs text-theme-muted">
            Configure topic-wise, subject-wise, or full randomized placement assessments ({meta?.totalMcqs || 0} published MCQs available).
          </p>
        </div>
        <Badge tone="purple">
          <Sparkles className="h-3 w-3" />
          Single & Multi-Choice Support
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Quiz Builder Form */}
        <Card className="lg:col-span-7">
          <h2 className="mb-4 text-sm font-semibold text-theme-text">
            Configure Assessment
          </h2>

          {loadingMeta && !meta ? (
            <div className="space-y-4">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : (
            <form onSubmit={handleStartQuiz} className="space-y-5">
              {/* Mode Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-theme-text/80">
                  Assessment Mode
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      id: 'practice',
                      title: 'Practice Mode',
                      desc: 'Instant answer checking & detailed explanations while solving.',
                    },
                    {
                      id: 'placement-mock',
                      title: 'Placement Mock Mode',
                      desc: 'Strict exam simulation; answers & explanations revealed only after submission.',
                    },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        mode === item.id
                          ? 'border-brand-purple bg-brand-purpleSoft'
                          : 'border-theme-border bg-theme-softPurple/50 hover:border-theme-border'
                      }`}
                    >
                      <p className="text-xs font-semibold text-theme-text">{item.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-theme-muted">
                        {item.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Scope Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-theme-text/80">
                  Quiz Scope
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { id: 'random', label: 'Randomized Mix' },
                    { id: 'subject', label: 'Subject-wise' },
                    { id: 'topic', label: 'Topic-wise' },
                    { id: 'placement-pack', label: 'Placement Pack' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScope(item.id)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        scope === item.id
                          ? 'border-indigo-200 bg-brand-blueSoft text-blue-200'
                          : 'border-theme-border bg-theme-softPurple/50 text-theme-muted hover:text-theme-text'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {(scope === 'subject' || scope === 'topic') && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Select
                    id="subjectId"
                    label="Subject"
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    options={subjects.map((s) => ({
                      value: s._id,
                      label: `${s.name} (${s.mcqCount} MCQs)`,
                    }))}
                  />
                  {scope === 'topic' && (
                    <Select
                      id="topicId"
                      label="Topic"
                      value={topicId}
                      onChange={(e) => setTopicId(e.target.value)}
                      options={filteredTopics.map((t) => ({
                        value: t._id,
                        label: `${t.title} (${t.mcqCount})`,
                      }))}
                    />
                  )}
                </div>
              )}

              {/* Question Count + Difficulty */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-theme-text/80">
                    Question Count
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {QUESTION_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuestionCount(cnt)}
                        className={`rounded-lg border py-2 font-mono text-xs font-semibold transition-colors ${
                          questionCount === cnt
                            ? 'border-brand-purple bg-brand-purple text-white'
                            : 'border-theme-border bg-theme-softPurple/60 text-theme-text/80 hover:border-theme-border'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <Select
                  id="difficulty"
                  label="Difficulty Filter"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  options={DIFFICULTIES}
                />
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 px-4 py-3 text-xs text-theme-muted sm:flex-row sm:items-center">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-brand-purple" />
                  Timed countdown: {Math.max(5, Math.round(questionCount * 1.2))} min (auto-submits on timeout)
                </span>
                <Button type="submit" loading={generating}>
                  <Play className="h-3.5 w-3.5" />
                  Start Assessment
                </Button>
              </div>
            </form>
          )}
        </Card>

        {/* Recent Attempts History */}
        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-semibold text-theme-text">Recent Assessments</h2>
            </div>
            <span className="text-xs text-theme-muted">Latest 8</span>
          </div>

          {history.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="No quiz attempts yet"
              description="Start a practice quiz or timed placement mock to track accuracy and weak topics."
            />
          ) : (
            <div className="space-y-2.5">
              {history.map((att) => {
                const isDone = att.status !== 'in_progress';
                const targetUrl = isDone
                  ? `/quizzes/attempts/${att._id}/results`
                  : `/quizzes/attempts/${att._id}`;

                return (
                  <Link
                    key={att._id}
                    to={targetUrl}
                    className="flex items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 p-3.5 transition-colors hover:border-brand-secondary/40"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={att.mode === 'placement-mock' ? 'purple' : 'blue'}
                        >
                          {att.mode === 'placement-mock' ? 'Mock' : 'Practice'}
                        </Badge>
                        {!isDone && <Badge tone="warning">In Progress</Badge>}
                      </div>
                      <p className="mt-1.5 truncate text-xs font-semibold text-theme-text">
                        {att.quiz?.title || 'Quiz Assessment'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-theme-muted">
                        {isDone
                          ? `Score: ${att.score}/${att.maxScore} (${att.accuracy}%)`
                          : 'Resume timed session'}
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
