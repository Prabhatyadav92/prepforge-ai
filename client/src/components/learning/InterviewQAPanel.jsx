import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, CheckCircle } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import CodeBlock from './CodeBlock.jsx';

export default function InterviewQAPanel({ questions = [] }) {
  const [openMap, setOpenMap] = useState({});

  if (questions.length === 0) {
    return (
      <p className="text-xs text-theme-muted">
        No interview questions linked to this topic yet.
      </p>
    );
  }

  const toggle = (id) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {questions.map((q, idx) => {
        const isOpen = Boolean(openMap[q._id]);
        return (
          <div
            key={q._id}
            className="rounded-xl border border-theme-border bg-white p-5 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-brand-purple">
                    Interview Q#{idx + 1}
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
                <h4 className="text-sm font-semibold text-theme-text">{q.prompt}</h4>
              </div>

              <button
                type="button"
                onClick={() => toggle(q._id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-theme-border bg-theme-softPurple px-3 py-1.5 text-xs font-medium text-brand-purple hover:bg-theme-lavender"
              >
                {isOpen ? (
                  <>
                    Hide Answer <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Reveal Answer <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>

            {isOpen && (
              <div className="mt-4 space-y-3 border-t border-theme-border pt-4 text-xs">
                <div>
                  <p className="font-semibold text-theme-text">Model Answer</p>
                  <p className="mt-1 leading-relaxed text-theme-text/80">
                    {q.sampleAnswer}
                  </p>
                </div>

                {q.codeSnippet && (
                  <CodeBlock code={q.codeSnippet} language="javascript" title="Code Example" />
                )}

                {q.keyPoints?.length > 0 && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                    <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-700">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Key Points Interviewers Look For
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-theme-text/80">
                      {q.keyPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {q.commonMistakes?.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                    <p className="mb-1 flex items-center gap-1.5 font-semibold text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Common Mistake to Avoid
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-theme-text/80">
                      {q.commonMistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
