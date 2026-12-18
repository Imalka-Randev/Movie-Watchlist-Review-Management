import { Link } from 'react-router-dom';
import { ArrowLeft, Film } from 'lucide-react';

export const ComingSoonPage = ({ title, description }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-cinema-muted">{description}</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-cinema-border bg-cinema-surface/40 px-6 py-16 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cinema-surface text-cinema-primary">
          <Film className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-cinema-text">
          Scheduled for the next development milestone
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-cinema-muted">
          The backend API for this view is ready. Use Dashboard or All Movies to browse and add
          movies in the meantime.
        </p>
        <Link
          to="/movies"
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-cinema-surface px-4 py-2 text-sm font-medium text-cinema-text border border-cinema-border transition hover:bg-cinema-surface-elevated"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Go to All Movies</span>
        </Link>
      </div>
    </div>
  );
};
