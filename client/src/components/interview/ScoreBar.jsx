export default function ScoreBar({ label, score = 0, color = 'from-brand-purple to-brand-blue' }) {
  const safe = Math.max(0, Math.min(100, Math.round(score)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-mono font-semibold text-white">{safe}/100</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-300`}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}
