import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Lightbulb,
  History,
  BookOpen,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchProblemDetail,
  fetchSubmissions,
  runSampleCode,
  submitSolutionCode,
} from '../../features/coding/codingSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';

const LEFT_TABS = [
  { id: 'description', label: 'Description', icon: FileText },
  { id: 'hints', label: 'Hints', icon: Lightbulb },
  { id: 'editorial', label: 'Editorial', icon: BookOpen },
  { id: 'submissions', label: 'Submissions', icon: History },
];

export default function CodingWorkspacePage() {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const {
    currentProblem,
    submissions,
    executionOutput,
    loadingDetail,
    running,
    submitting,
    error,
    execError,
  } = useSelector((state) => state.coding);

  const [leftTab, setLeftTab] = useState('description');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');

  useEffect(() => {
    dispatch(fetchProblemDetail(slug));
    dispatch(fetchSubmissions(slug));
  }, [dispatch, slug]);

  useEffect(() => {
    if (currentProblem?.starterCode) {
      setCode(currentProblem.starterCode[language] || '');
    }
  }, [currentProblem?._id, language]);

  const handleReset = () => {
    if (currentProblem?.starterCode) {
      setCode(currentProblem.starterCode[language] || '');
      toast.success('Reset to starter code');
    }
  };

  const handleRun = async () => {
    const res = await dispatch(runSampleCode({ slug, language, code }));
    if (runSampleCode.rejected.match(res)) {
      toast.error(res.payload || 'Sample run failed');
    }
  };

  const handleSubmit = async () => {
    const res = await dispatch(submitSolutionCode({ slug, language, code }));
    if (submitSolutionCode.fulfilled.match(res)) {
      if (res.payload.submission.status === 'Accepted') {
        toast.success('Accepted! All test cases passed.');
      } else {
        toast.error(`Result: ${res.payload.submission.status}`);
      }
    } else {
      toast.error(res.payload || 'Submission failed');
    }
  };

  if (loadingDetail && !currentProblem) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-[520px]" />
          <Skeleton className="h-[520px]" />
        </div>
      </div>
    );
  }

  if (error || !currentProblem) {
    return (
      <ErrorState
        title="Could not load coding problem"
        message={error || 'Problem not found.'}
        onRetry={() => dispatch(fetchProblemDetail(slug))}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/coding"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Coding Problems
        </Link>

        <div className="flex items-center gap-2">
          <Badge tone="blue">{currentProblem.category}</Badge>
          <Badge
            tone={
              currentProblem.difficulty === 'Easy'
                ? 'success'
                : currentProblem.difficulty === 'Hard'
                ? 'danger'
                : 'warning'
            }
          >
            {currentProblem.difficulty}
          </Badge>
          {currentProblem.isSolved && (
            <Badge tone="success">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Pane: Problem Description, Hints, Editorial, Submissions */}
        <Card className="flex h-[680px] flex-col lg:col-span-5" padding="p-0">
          <div className="flex flex-wrap gap-1 border-b border-theme-border px-3 py-2.5">
            {LEFT_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  leftTab === id
                    ? 'bg-brand-purpleSoft text-brand-purple'
                    : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
            {leftTab === 'description' && (
              <>
                <div>
                  <h1 className="text-lg font-bold text-theme-text">
                    {currentProblem.title}
                  </h1>
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-theme-text/80">
                    {currentProblem.description}
                  </p>
                </div>

                {currentProblem.examples?.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="font-semibold text-theme-text">Examples</h2>
                    {currentProblem.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-3.5 font-mono text-xs"
                      >
                        <p className="text-theme-text/80">
                          <span className="font-semibold text-theme-muted">Input: </span>
                          {ex.input}
                        </p>
                        <p className="mt-1 text-emerald-700">
                          <span className="font-semibold text-theme-muted">Output: </span>
                          {ex.output}
                        </p>
                        {ex.explanation && (
                          <p className="mt-1.5 font-sans text-theme-muted">
                            {ex.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {currentProblem.constraints?.length > 0 && (
                  <div>
                    <h2 className="mb-2 font-semibold text-theme-text">Constraints</h2>
                    <ul className="list-inside list-disc space-y-1 font-mono text-[11px] text-theme-muted">
                      {currentProblem.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {leftTab === 'hints' && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-theme-text">Problem Hints</h2>
                {(currentProblem.hints || []).map((hint, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-theme-text"
                  >
                    <span className="font-semibold text-amber-700">Hint {i + 1}: </span>
                    {hint}
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'editorial' && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-theme-text">
                  Approach & Complexity
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-theme-text/80">
                  {currentProblem.editorialSolution || 'Editorial coming soon.'}
                </p>
              </div>
            )}

            {leftTab === 'submissions' && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-theme-text">
                  Submission History
                </h2>
                {submissions.length === 0 ? (
                  <p className="text-theme-muted">
                    No submissions yet for this problem.
                  </p>
                ) : (
                  submissions.map((sub) => (
                    <button
                      key={sub._id}
                      type="button"
                      onClick={() => {
                        if (sub.code) {
                          setLanguage(sub.language);
                          setCode(sub.code);
                          toast.success('Loaded submission code into editor');
                        }
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-theme-border bg-theme-softPurple/50 p-3 text-left hover:border-brand-secondary/40"
                    >
                      <div>
                        <Badge
                          tone={sub.status === 'Accepted' ? 'success' : 'danger'}
                        >
                          {sub.status}
                        </Badge>
                        <p className="mt-1 font-mono text-[11px] text-theme-muted">
                          {sub.language} &bull;{' '}
                          {sub.executionResult?.passedCount ?? 0}/
                          {sub.executionResult?.totalCount ?? 0} cases
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-theme-muted">
                        {sub.executionResult?.runtimeMs ?? 0}ms
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Right Pane: Monaco Editor + Sandboxed Test Results */}
        <div className="flex h-[680px] flex-col gap-4 lg:col-span-7">
          <Card className="flex flex-1 flex-col overflow-hidden" padding="p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme-border bg-theme-softPurple/50 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-lg border border-theme-border bg-white px-2.5 py-1.5 text-xs font-medium text-theme-text focus:border-brand-purple focus:outline-none"
                >
                  <option value="javascript">JavaScript (Node 18)</option>
                  <option value="python">Python 3</option>
                </select>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-lg border border-theme-border bg-white px-2.5 py-1.5 text-xs text-theme-muted hover:text-theme-text"
                  title="Reset to starter template"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  loading={running}
                  disabled={submitting}
                  onClick={handleRun}
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Sample
                </Button>
                <Button
                  size="sm"
                  loading={submitting}
                  disabled={running}
                  onClick={handleSubmit}
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit
                </Button>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              <Editor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val ?? '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono, monospace',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  padding: { top: 12 },
                }}
              />
            </div>
          </Card>

          {/* Test Cases & Output Drawer */}
          <Card className="h-56 overflow-y-auto" padding="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Sandboxed Execution Output
              </h2>
              {executionOutput && (
                <div className="flex items-center gap-2">
                  <Badge
                    tone={
                      executionOutput.status === 'Accepted' ? 'success' : 'danger'
                    }
                  >
                    {executionOutput.status}
                  </Badge>
                  <span className="font-mono text-[11px] text-theme-muted">
                    {executionOutput.passedCount}/{executionOutput.totalCount} passed &bull;{' '}
                    {executionOutput.runtimeMs}ms
                  </span>
                </div>
              )}
            </div>

            {execError && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{execError}</span>
              </div>
            )}

            {!executionOutput && !execError && (
              <div className="space-y-2 text-xs text-theme-muted">
                <p>Sample test cases ({currentProblem.visibleTestCases?.length || 0} visible):</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(currentProblem.visibleTestCases || []).map((tc) => (
                    <div
                      key={tc.index}
                      className="rounded-lg border border-theme-border bg-theme-softPurple/50 p-2.5 font-mono text-[11px]"
                    >
                      <p className="text-theme-muted">Input: {tc.displayInput}</p>
                      <p className="text-theme-text">Expected: {tc.displayExpected}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {executionOutput && (
              <div className="space-y-3 text-xs">
                {executionOutput.stderr && (
                  <pre className="overflow-x-auto rounded-lg border border-rose-300 bg-rose-50 p-2.5 font-mono text-[11px] text-rose-800">
                    {executionOutput.stderr}
                  </pre>
                )}
                {executionOutput.stdout && (
                  <pre className="overflow-x-auto rounded-lg border border-theme-border bg-white p-2.5 font-mono text-[11px] text-theme-text/80">
                    stdout: {executionOutput.stdout}
                  </pre>
                )}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(executionOutput.testCaseResults || []).map((tc) => (
                    <div
                      key={tc.index}
                      className={`rounded-lg border p-2.5 font-mono text-[11px] ${
                        tc.passed
                          ? 'border-emerald-300 bg-emerald-50'
                          : 'border-rose-300 bg-rose-50'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between font-sans font-semibold">
                        <span className="text-theme-text">
                          Case #{tc.index + 1} {tc.hidden ? '(Hidden)' : ''}
                        </span>
                        {tc.passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-600">
                            <XCircle className="h-3.5 w-3.5" /> Fail
                          </span>
                        )}
                      </div>
                      {!tc.hidden && (
                        <>
                          <p className="truncate text-theme-muted">In: {tc.displayInput}</p>
                          <p className="truncate text-theme-text/80">Exp: {tc.expectedOutput}</p>
                          <p className="truncate text-theme-text">
                            Got: {tc.error || tc.actualOutput}
                          </p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
