import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, Plus, Star } from 'lucide-react';
import { useMovies } from '../hooks/useMovies.js';
import { MovieCard } from '../components/MovieCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export const WatchedPage = () => {
  const { openAddMovieModal, refreshKey } = useOutletContext();

  const { movies, loading, error, refetch } = useMovies(
    { status: 'WATCHED' },
    refreshKey
  );

  const sortedWatched = useMemo(() => {
    return [...movies].sort((a, b) => {
      const dateA = a.watchedDate || a.addedDate || '';
      const dateB = b.watchedDate || b.addedDate || '';
      return dateB.localeCompare(dateA);
    });
  }, [movies]);

  const ratedSummary = useMemo(() => {
    const rated = movies.filter((m) => typeof m.rating === 'number');
    if (rated.length === 0) return null;
    const sum = rated.reduce((acc, m) => acc + m.rating, 0);
    return {
      count: rated.length,
      average: (sum / rated.length).toFixed(1),
    };
  }, [movies]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
            Watched Movies
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Completed titles along with your personal ratings and completion dates.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddMovieModal}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-cinema-primary px-4 py-2 text-sm font-semibold text-cinema-text transition hover:bg-cinema-primary-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Movie</span>
        </button>
      </div>

      {!loading && !error && movies.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-cinema-border bg-cinema-surface px-3 py-1.5 text-cinema-text">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span className="font-semibold">{movies.length}</span>
            <span className="text-cinema-muted">
              completed {movies.length === 1 ? 'movie' : 'movies'}
            </span>
          </span>

          {ratedSummary && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-cinema-border bg-cinema-surface px-3 py-1.5 text-cinema-text">
              <Star className="h-4 w-4 fill-current text-cinema-rating" aria-hidden="true" />
              <span className="font-semibold text-cinema-rating">
                {ratedSummary.average} / 10
              </span>
              <span className="text-cinema-muted">
                avg across {ratedSummary.count} rated
              </span>
            </span>
          )}
        </div>
      )}

      {error && (
        <ErrorMessage
          title="Failed to load watched movies"
          message={error}
          onRetry={refetch}
        />
      )}

      {loading ? (
        <LoadingState label="Loading watched history..." />
      ) : !error && sortedWatched.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No watched movies yet"
          description="Mark movies as Watched to record completion dates, ratings, and personal reviews."
          actionLabel="Add a watched movie"
          onAction={openAddMovieModal}
        />
      ) : !error ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {sortedWatched.map((movie) => (
            <MovieCard key={movie.id} movie={movie} showWatchedDate />
          ))}
        </div>
      ) : null}
    </div>
  );
};
