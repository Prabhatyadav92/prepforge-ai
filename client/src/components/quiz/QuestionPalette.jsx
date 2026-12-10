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
            'border-slate-800 bg-navy-900 text-slate-400 hover:border-slate-700 hover:text-white';
          if (isMarked && isAnswered) {
            style = 'border-amber-500/60 bg-amber-500/20 text-amber-200';
          } else if (isMarked) {
            style = 'border-amber-500/50 bg-amber-500/10 text-amber-300';
          } else if (isAnswered) {
            style = 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300';
          }

          if (isCurrent) {
            style += ' ring-2 ring-purple-500 ring-offset-1 ring-offset-navy-850';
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

      <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-emerald-500/50" />
          Answered
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-amber-500/50" />
          Marked for review
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-slate-800 border border-slate-700" />
          Unvisited / Empty
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded ring-2 ring-purple-500" />
          Current
        </div>
      </div>
    </div>
  );
}
