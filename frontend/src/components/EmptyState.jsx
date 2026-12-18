import { Film } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Film,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-cinema-border bg-cinema-surface/40 px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cinema-surface text-cinema-muted">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-cinema-text">{title}</h2>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-cinema-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-cinema-primary px-4 py-2 text-sm font-semibold text-cinema-text transition hover:bg-cinema-primary-hover cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
