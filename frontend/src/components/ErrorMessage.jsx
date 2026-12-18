import { AlertCircle, RefreshCw } from 'lucide-react';

export const ErrorMessage = ({ title = 'Unable to load data', message, onRetry }) => {
  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-xl border border-cinema-primary/40 bg-cinema-primary/10 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-cinema-primary"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-cinema-text">{title}</p>
          <p className="text-sm text-cinema-text/85">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-cinema-border bg-cinema-surface px-4 py-2 text-sm font-medium text-cinema-text transition hover:bg-cinema-surface-elevated cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
};
