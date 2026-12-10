import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import CodeBlock from '../../components/learning/CodeBlock.jsx';

const SUBJECT_FILTERS = [
  { slug: 'all', name: 'All Subjects' },
  { slug: 'javascript', name: 'JavaScript' },
  { slug: 'react', name: 'React.js' },
  { slug: 'node', name: 'Node.js' },
  { slug: 'express', name: 'Express.js' },
  { slug: 'mongodb', name: 'MongoDB' },
  { slug: 'dbms', name: 'DBMS' },
  { slug: 'os', name: 'Operating Systems' },
  { slug: 'cn', name: 'Computer Networks' },
  { slug: 'oop', name: 'OOP & SOLID' },
];

export default function QABankPage() {
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [subject, setSubject] = useState('all');
  const [type, setType] = useState('Interview');
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState({});

  const loadQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/questions/bank', {
        params: { subject, type, difficulty, search, page, limit: 20 },
      });
      setQuestions(data.data.questions);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load Q&A bank'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadQuestions, 180);
    return () => clearTimeout(timer);
  }, [subject, type, difficulty, search, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/learn"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Modules
          </Link>
          <h1 className="text-xl font-bold text-white">
            MERN & CS Fundamentals Interview Q&A Bank
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Browse all {pagination?.total ?? 0} interview questions, model answers, MCQs, and common mistakes.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUBJECT_FILTERS.map((s) => (
          <button
            key={s.slug}
            type="button"
            onClick={() => {
              setSubject(s.slug);
              setPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              subject === s.slug
                ? 'bg-brand-purple text-white'
                : 'border border-slate-800 bg-navy-850 text-slate-400 hover:text-white'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {['Interview', 'MCQ', 'all'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                type === t
                  ? 'bg-brand-blueSoft text-blue-200 border border-blue-500/40'
                  : 'border border-slate-800 bg-navy-850 text-slate-400'
              }`}
            >
              {t === 'all' ? 'All Types' : t === 'Interview' ? 'Interview Q&As' : 'MCQs'}
            </button>
          ))}
          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-800 bg-navy-850 px-3 py-1.5 text-xs text-slate-200"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search questions or concepts..."
            className="w-full rounded-lg border border-slate-800 bg-navy-850 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-brand-purple focus:outline-none"
          />
        </div>
      </div>

      {loading && questions.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load Q&A bank" message={error} onRetry={loadQuestions} />
      ) : (
        <div className="space-y-3">
          {questions.map((q) => {
            const isOpen = Boolean(expanded[q._id]);
            return (
              <Card key={q._id} padding="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={q.type === 'Interview' ? 'blue' : 'purple'}>{q.type}</Badge>
                      {q.subject?.name && <Badge tone="neutral">{q.subject.name}</Badge>}
                      <Badge
                        tone={
                          q.difficulty === 'Easy'
                            ? 'success'
                            : q.difficulty === 'Hard'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {q.difficulty}
                      </Badge>
                    </div>
                    <h2 className="text-sm font-semibold text-white">{q.prompt}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [q._id]: !prev[q._id] }))
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-navy-900 px-3 py-1.5 text-xs text-slate-200 hover:border-purple-500/40"
                  >
                    {isOpen ? (
                      <>
                        Hide <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Answer <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-slate-800 pt-3 text-xs">
                    {q.type === 'Interview' ? (
                      <>
                        <p className="leading-relaxed text-slate-200">{q.sampleAnswer}</p>
                        {q.codeSnippet && (
                          <CodeBlock code={q.codeSnippet} language="javascript" title="Code Example" />
                        )}
                        {q.keyPoints?.length > 0 && (
                          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                            <p className="mb-1 flex items-center gap-1.5 font-semibold text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Key Points
                            </p>
                            <ul className="list-inside list-disc space-y-0.5 text-slate-300">
                              {q.keyPoints.map((kp, idx) => (
                                <li key={idx}>{kp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="space-y-1">
                          {(q.options || []).map((opt) => (
                            <p
                              key={opt.key}
                              className={
                                q.correctAnswers?.includes(opt.key)
                                  ? 'font-semibold text-emerald-300'
                                  : 'text-slate-400'
                              }
                            >
                              {opt.key}. {opt.text}
                            </p>
                          ))}
                        </div>
                        {q.explanation && (
                          <p className="text-slate-300">
                            <span className="font-semibold text-white">Explanation: </span>
                            {q.explanation}
                          </p>
                        )}
                      </>
                    )}

                    {q.commonMistakes?.length > 0 && (
                      <p className="flex items-center gap-1.5 text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Avoid: {q.commonMistakes[0]}
                      </p>
                    )}
                  </div>
                )}
              </Card>
            );
          })}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
