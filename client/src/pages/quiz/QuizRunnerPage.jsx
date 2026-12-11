import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  checkPracticeQuestion,
  fetchAttempt,
  submitQuizAttempt,
} from '../../features/quiz/quizSlice.js';
import api from '../../services/api.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import CodeBlock from '../../components/learning/CodeBlock.jsx';
import QuizTimer from '../../components/quiz/QuizTimer.jsx';
import QuestionPalette from '../../components/quiz/QuestionPalette.jsx';

export default function QuizRunnerPage() {
  const { attemptId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { activeAttempt, loadingAttempt, submitting, checkingId, error } =
    useSelector((state) => state.quiz);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState({});
  const [markedIds, setMarkedIds] = useState(new Set());

  useEffect(() => {
    dispatch(fetchAttempt(attemptId));
  }, [dispatch, attemptId]);

  useEffect(() => {
    if (!activeAttempt) return;
    if (activeAttempt.status !== 'in_progress') {
      navigate(`/quizzes/attempts/${attemptId}/results`, { replace: true });
      return;
    }

    const initialSel = {};
    (activeAttempt.questions || []).forEach((q) => {
      initialSel[q._id] = q.selectedOptions || [];
    });
    setSelections(initialSel);
    setMarkedIds(new Set((activeAttempt.markedForReview || []).map(String)));
  }, [activeAttempt?._id, activeAttempt?.status, attemptId, navigate]);

  const questions = activeAttempt?.questions || [];
  const currentQ = questions[currentIndex];
  const isPractice = activeAttempt?.mode === 'practice';

  const buildAnswerPayload = useCallback(
    (selMap) =>
      Object.entries(selMap).map(([questionId, selectedOptions]) => ({
        questionId,
        selectedOptions,
      })),
    []
  );

  // Persist progress gently on selection / review changes
  const persistProgress = useCallback(
    async (nextSel, nextMarked) => {
      try {
        await api.patch(`/quizzes/attempts/${attemptId}/progress`, {
          answers: buildAnswerPayload(nextSel),
          markedForReview: Array.from(nextMarked),
        });
      } catch {
        // Silent background save
      }
    },
    [attemptId, buildAnswerPayload]
  );

  const handleSelectOption = (optionKey) => {
    if (!currentQ) return;
    setSelections((prev) => {
      const existing = prev[currentQ._id] || [];
      let updated;
      if (currentQ.questionFormat === 'multiple') {
        updated = existing.includes(optionKey)
          ? existing.filter((k) => k !== optionKey)
          : [...existing, optionKey];
      } else {
        updated = [optionKey];
      }
      const next = { ...prev, [currentQ._id]: updated };
      persistProgress(next, markedIds);
      return next;
    });
  };

  const handleToggleMark = () => {
    if (!currentQ) return;
    setMarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQ._id)) {
        next.delete(currentQ._id);
      } else {
        next.add(currentQ._id);
      }
      persistProgress(selections, next);
      return next;
    });
  };

  const handleCheckPractice = async () => {
    if (!currentQ) return;
    const selectedOptions = selections[currentQ._id] || [];
    if (selectedOptions.length === 0) {
      toast.error('Select an option first.');
      return;
    }
    const res = await dispatch(
      checkPracticeQuestion({
        attemptId,
        questionId: currentQ._id,
        selectedOptions,
      })
    );
    if (checkPracticeQuestion.rejected.match(res)) {
      toast.error(res.payload || 'Could not check answer');
    }
  };

  const handleSubmit = useCallback(
    async (expired = false) => {
      const res = await dispatch(
        submitQuizAttempt({
          attemptId,
          answers: buildAnswerPayload(selections),
          markedForReview: Array.from(markedIds),
          expired,
        })
      );
      if (submitQuizAttempt.fulfilled.match(res)) {
        toast.success(
          expired ? 'Time expired — assessment auto-submitted!' : 'Assessment submitted!'
        );
        navigate(`/quizzes/attempts/${attemptId}/results`, { replace: true });
      } else {
        toast.error(res.payload || 'Submission failed');
      }
    },
    [attemptId, buildAnswerPayload, dispatch, markedIds, navigate, selections]
  );

  const answeredCount = useMemo(
    () => Object.values(selections).filter((arr) => arr?.length > 0).length,
    [selections]
  );

  if (loadingAttempt && !activeAttempt) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error || !currentQ) {
    return (
      <ErrorState
        title="Unable to load assessment"
        message={error || 'No questions found in this attempt.'}
        onRetry={() => dispatch(fetchAttempt(attemptId))}
      />
    );
  }

  const chosen = selections[currentQ._id] || [];
  const isMarked = markedIds.has(currentQ._id);
  const showFeedback = isPractice && currentQ.checkedInPractice;

  return (
    <div className="space-y-5">
      {/* Top Assessment Bar */}
      <Card padding="p-4" className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge tone={isPractice ? 'blue' : 'purple'}>
              {isPractice ? 'Practice Mode' : 'Placement Mock'}
            </Badge>
            <span className="text-xs text-theme-muted">
              {answeredCount}/{questions.length} answered
            </span>
          </div>
          <h1 className="mt-1 truncate text-sm font-semibold text-theme-text">
            {activeAttempt.quiz?.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <QuizTimer
            expiresAt={activeAttempt.expiresAt}
            onExpire={() => handleSubmit(true)}
          />
          <Button
            variant="primary"
            size="sm"
            loading={submitting}
            onClick={() => handleSubmit(false)}
          >
            <Send className="h-3.5 w-3.5" />
            Submit Test
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Question Area */}
        <Card className="space-y-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme-border pb-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-brand-purple">
                Question {currentIndex + 1} of {questions.length}
              </span>
              {currentQ.subject?.name && (
                <Badge tone="neutral">{currentQ.subject.name}</Badge>
              )}
              <Badge
                tone={
                  currentQ.difficulty === 'Easy'
                    ? 'success'
                    : currentQ.difficulty === 'Hard'
                    ? 'danger'
                    : 'warning'
                }
              >
                {currentQ.difficulty}
              </Badge>
              {currentQ.questionFormat === 'multiple' && (
                <Badge tone="blue">Multi-Select</Badge>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleMark}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                isMarked
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-theme-border bg-theme-softPurple/60 text-theme-muted hover:text-theme-text'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              {isMarked ? 'Marked for Review' : 'Mark for Review'}
            </button>
          </div>

          <p className="text-base font-medium leading-relaxed text-theme-text">
            {currentQ.prompt}
          </p>

          {currentQ.codeSnippet && (
            <CodeBlock code={currentQ.codeSnippet} language="javascript" />
          )}

          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const isSelected = chosen.includes(opt.key);
              const isCorrectOpt = currentQ.correctAnswers?.includes(opt.key);

              let optClass =
                'border-theme-border bg-theme-softPurple/50 text-theme-text hover:border-theme-border';

              if (showFeedback) {
                if (isCorrectOpt) {
                  optClass = 'border-emerald-300 bg-emerald-50 text-emerald-800';
                } else if (isSelected && !currentQ.isCorrect) {
                  optClass = 'border-rose-300 bg-rose-50 text-rose-800';
                }
              } else if (isSelected) {
                optClass = 'border-brand-purple bg-theme-lavender text-brand-purple font-medium';
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleSelectOption(opt.key)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${optClass}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/35 font-mono text-xs font-semibold">
                    {opt.key}
                  </span>
                  <span className="flex-1">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Panel (Practice Mode Only) */}
          {showFeedback && (
            <div
              className={`rounded-xl border p-4 text-xs ${
                currentQ.isCorrect
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-rose-300 bg-rose-50'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {currentQ.isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Correct Answer!
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-rose-700">
                    <XCircle className="h-4 w-4" /> Incorrect &mdash; Correct:{' '}
                    {currentQ.correctAnswers?.join(', ')}
                  </span>
                )}
              </div>
              {currentQ.explanation && (
                <p className="mt-2 leading-relaxed text-theme-text">
                  {currentQ.explanation}
                </p>
              )}
              {currentQ.commonMistakes?.length > 0 && (
                <p className="mt-2 flex items-center gap-1.5 text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Common mistake: {currentQ.commonMistakes[0]}
                </p>
              )}
            </div>
          )}

          {/* Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-theme-border pt-4">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex items-center gap-2">
              {isPractice && (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={checkingId === currentQ._id}
                  onClick={handleCheckPractice}
                >
                  Check Answer
                </Button>
              )}
              {currentIndex < questions.length - 1 ? (
                <Button
                  size="sm"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  loading={submitting}
                  onClick={() => handleSubmit(false)}
                >
                  Finish & Submit
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Right Question Navigator Palette */}
        <Card className="lg:col-span-4">
          <h2 className="mb-3 text-sm font-semibold text-theme-text">
            Question Navigator
          </h2>
          <QuestionPalette
            questions={questions}
            currentIndex={currentIndex}
            selections={selections}
            markedIds={markedIds}
            onJump={(idx) => setCurrentIndex(idx)}
          />
        </Card>
      </div>
    </div>
  );
}
