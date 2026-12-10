import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';

export default function QuizTimer({ expiresAt, onExpire }) {
  const expiredCalledRef = useRef(false);

  const computeRemaining = () => {
    if (!expiresAt) return 0;
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  };

  const [secondsLeft, setSecondsLeft] = useState(computeRemaining);

  useEffect(() => {
    expiredCalledRef.current = false;
    setSecondsLeft(computeRemaining());

    const timer = setInterval(() => {
      const next = computeRemaining();
      setSecondsLeft(next);
      if (next <= 0 && !expiredCalledRef.current) {
        expiredCalledRef.current = true;
        clearInterval(timer);
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const urgent = secondsLeft <= 120;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
        urgent
          ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
          : 'border-slate-700 bg-navy-900 text-slate-100'
      }`}
    >
      <Clock className={`h-3.5 w-3.5 ${urgent ? 'text-rose-400 animate-pulse' : 'text-purple-400'}`} />
      <span>{formatted}</span>
    </div>
  );
}
