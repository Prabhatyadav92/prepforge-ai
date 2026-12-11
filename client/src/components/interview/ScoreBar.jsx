export default function ScoreBar({ label, score = 0, color = 'from-brand-secondary to-brand-purple' }) {
  const safe = Math.max(0, Math.min(100, Math.round(score)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-theme-text">{label}</span>
        <span className="font-mono font-semibold text-brand-purple">{safe}/100</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-theme-lavender">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-300`}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}
