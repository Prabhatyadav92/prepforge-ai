export default function Card({ children, className = '', padding = 'p-5' }) {
  return (
    <div
      className={`rounded-xl border border-theme-border bg-theme-card shadow-card ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
