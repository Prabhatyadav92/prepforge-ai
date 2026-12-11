export default function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-theme-lavender/80 ${className}`}
      aria-hidden="true"
    />
  );
}
