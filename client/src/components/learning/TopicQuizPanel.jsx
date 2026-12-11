import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { extractErrorMessage } from '../../services/api.js';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import CodeBlock from './CodeBlock.jsx';

export default function TopicQuizPanel({ topicId, mcqs = [] }) {
  const [selections, setSelections] = useState({});
  const [results, setResults] = useState({});
  const [checkingId, setCheckingId] = useState(null);

  if (mcqs.length === 0) {
    return (
      <p className="text-xs text-slate-400">
        No inline MCQs attached to this topic yet.
      </p>
    );
  }

  const toggleOption = (qId, key, format) => {
    setSelections((prev) => {
      const current = prev[qId] || [];
      if (format === 'multiple') {
        return {
          ...prev,
          [qId]: current.includes(key)
            ? current.filter((k) => k !== key)
            : [...current, key],
        };
      }
      return { ...prev, [qId]: [key] };
    });
  };

  const handleCheck = async (qId) => {
    const selectedOptions = selections[qId] || [];
    if (selectedOptions.length === 0) {
      toast.error('Please select an option first.');
      return;
    }

    setCheckingId(qId);
    try {
      const { data } = await api.post(`/topics/${topicId}/check-mcq`, {
        questionId: qId,
        selectedOptions,
      });
      setResults((prev) => ({ ...prev, [qId]: data.data }));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to check answer'));
    } finally {
      setCheckingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {mcqs.map((q, idx) => {
        const chosen = selections[q._id] || [];
        const result = results[q._id];

        return (
          <div
            key={q._id}
            className="rounded-xl border border-theme-border bg-white p-5 shadow-card"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-brand-purple">
                Quick Check #{idx + 1}
              </span>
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

            <p className="text-sm font-medium text-theme-text">{q.prompt}</p>

            {q.codeSnippet && (
              <div className="mt-3">
                <CodeBlock code={q.codeSnippet} language="javascript" />
              </div>
            )}

            <div className="mt-4 space-y-2">
              {q.options.map((opt) => {
                const isSelected = chosen.includes(opt.key);
                const isCorrectOpt = result?.correctAnswers?.includes(opt.key);
                let borderClass = 'border-theme-border bg-theme-softPurple/40 text-theme-text hover:border-brand-secondary/50';

                if (result) {
                  if (isCorrectOpt) {
                    borderClass = 'border-emerald-300 bg-emerald-50 text-emerald-800';
                  } else if (isSelected && !result.isCorrect) {
                    borderClass = 'border-rose-300 bg-rose-50 text-rose-800';
                  }
                } else if (isSelected) {
                  borderClass = 'border-brand-purple bg-theme-lavender text-brand-purple font-medium';
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => toggleOption(q._id, opt.key, q.questionFormat)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${borderClass}`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-current/40 font-mono text-[11px] font-semibold">
                      {opt.key}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Button
                size="sm"
                onClick={() => handleCheck(q._id)}
                loading={checkingId === q._id}
              >
                Check Answer
              </Button>

              {result && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                    result.isCorrect ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {result.isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Correct!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" /> Answer: {result.correctAnswers.join(', ')}
                    </>
                  )}
                </span>
              )}
            </div>

            {result?.explanation && (
              <div className="mt-3 rounded-lg border border-theme-border bg-theme-softPurple p-3 text-xs leading-relaxed text-theme-text/85">
                <span className="font-semibold text-theme-text">Explanation: </span>
                {result.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
