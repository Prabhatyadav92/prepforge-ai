export default function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-800/70 ${className}`}
      aria-hidden="true"
    />
  );
}
