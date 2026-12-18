import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bookmark, Clock, PlayCircle, Plus } from 'lucide-react';
import { useMovies } from '../hooks/useMovies.js';
import { MovieCard } from '../components/MovieCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export const WatchlistPage = () => {
  const { openAddMovieModal, refreshKey } = useOutletContext();
  const [activeTab, setActiveTab] = useState('ALL');

  const queryFilters = useMemo(() => {
    if (activeTab === 'WATCHING') return { status: 'WATCHING' };
    if (activeTab === 'PLANNED') return { status: 'PLANNED' };
    return {};
  }, [activeTab]);

  const { movies, loading, error, refetch } = useMovies(queryFilters, refreshKey);

  const watchingMovies = useMemo(
    () => movies.filter((movie) => movie.status === 'WATCHING'),
    [movies]
  );

  const plannedMovies = useMemo(
    () => movies.filter((movie) => movie.status === 'PLANNED'),
    [movies]
  );

  const visibleMovies = useMemo(() => {
    if (activeTab === 'WATCHING') return watchingMovies;
    if (activeTab === 'PLANNED') return plannedMovies;
    return [...watchingMovies, ...plannedMovies];
  }, [activeTab, watchingMovies, plannedMovies]);

  const tabs = [
    { id: 'ALL', label: 'All Watchlist' },
    { id: 'WATCHING', label: 'Watching' },
    { id: 'PLANNED', label: 'Planned' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
            Watchlist
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Movies you are currently watching or plan to watch next.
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

      {/* Filter Tabs */}
      <div
        className="flex flex-wrap items-center gap-2 border-b border-cinema-border/70 pb-3"
        role="group"
        aria-label="Filter watchlist by status"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition cursor-pointer ${
                isActive
                  ? 'border-cinema-primary bg-cinema-primary/15 text-cinema-primary'
                  : 'border-cinema-border bg-cinema-surface text-cinema-muted hover:text-cinema-text'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <ErrorMessage
          title="Failed to load watchlist"
          message={error}
          onRetry={refetch}
        />
      )}

      {loading ? (
        <LoadingState label="Loading your watchlist..." />
      ) : !error && visibleMovies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={
            activeTab === 'WATCHING'
              ? 'No movies currently being watched'
              : activeTab === 'PLANNED'
                ? 'No planned movies in your watchlist'
                : 'Your watchlist is empty'
          }
          description="Add a movie with Planned or Watching status to build your upcoming watch queue."
          actionLabel="Add Movie"
          onAction={openAddMovieModal}
        />
      ) : !error && activeTab === 'ALL' ? (
        <div className="space-y-8">
          {watchingMovies.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-cinema-text">
                  Currently Watching ({watchingMovies.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {watchingMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </section>
          )}

          {plannedMovies.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-cinema-text">
                  Planned to Watch ({plannedMovies.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {plannedMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : !error ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {visibleMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : null}
    </div>
  );
};
