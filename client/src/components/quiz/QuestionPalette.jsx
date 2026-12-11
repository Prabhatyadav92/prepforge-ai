export default function QuestionPalette({
  questions = [],
  currentIndex,
  selections = {},
  markedIds = new Set(),
  onJump,
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = (selections[q._id]?.length || 0) > 0;
          const isMarked = markedIds.has(q._id);

          let style =
            'border-theme-border bg-theme-softPurple/50 text-theme-muted hover:border-brand-secondary/50 hover:text-theme-text';
          if (isMarked && isAnswered) {
            style = 'border-amber-300 bg-amber-100 text-amber-800';
          } else if (isMarked) {
            style = 'border-amber-300 bg-amber-50 text-amber-700';
          } else if (isAnswered) {
            style = 'border-emerald-300 bg-emerald-50 text-emerald-700';
          }

          if (isCurrent) {
            style += ' ring-2 ring-brand-purple ring-offset-1 ring-offset-white';
          }

          return (
            <button
              key={q._id}
              type="button"
              onClick={() => onJump(idx)}
              className={`flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-all ${style}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-theme-border pt-3 text-[11px] text-theme-muted">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-emerald-400" />
          Answered
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-amber-400" />
          Marked for review
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-theme-softPurple border border-theme-border" />
          Unvisited / Empty
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded ring-2 ring-brand-purple" />
          Current
        </div>
      </div>
    </div>
  );
}
