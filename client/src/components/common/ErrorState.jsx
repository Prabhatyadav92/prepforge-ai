import { AlertTriangle } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({
  title = 'Could not load data',
  message = 'Something went wrong while fetching this section.',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-8 text-center">
      <AlertTriangle className="mb-2.5 h-8 w-8 text-rose-500" />
      <h3 className="text-sm font-semibold text-theme-text">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-theme-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          Try Again
        </Button>
      )}
    </div>
  );
}
