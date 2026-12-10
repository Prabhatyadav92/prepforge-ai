export default function Card({ children, className = '', padding = 'p-5' }) {
  return (
    <div
      className={`rounded-xl border border-slate-800/90 bg-navy-850 shadow-card ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
