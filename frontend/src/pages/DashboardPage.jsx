import { useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Film,
  Star,
} from 'lucide-react';
import { useStatistics } from '../hooks/useStatistics.js';
import { useMovies } from '../hooks/useMovies.js';
import { StatCard } from '../components/StatCard.jsx';
import { MovieCard } from '../components/MovieCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { GenreDistributionChart } from '../components/charts/GenreDistributionChart.jsx';
import { ViewingActivityChart } from '../components/charts/ViewingActivityChart.jsx';

export const DashboardPage = () => {
  const { openAddMovieModal, refreshKey } = useOutletContext();

  const {
    statistics,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useStatistics(refreshKey);

  const {
    movies,
    loading: moviesLoading,
    error: moviesError,
    refetch: refetchMovies,
  } = useMovies({}, refreshKey);

  const recentlyAdded = useMemo(() => {
    return [...movies]
      .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
      .slice(0, 6);
  }, [movies]);

  const handleRetryAll = () => {
    refetchStats();
    refetchMovies();
  };

  const isLoading = statsLoading && moviesLoading;
  const combinedError = statsError || moviesError;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="dashboard-heading" tabIndex={-1} className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
            Your Movie Collection
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Live overview of your watchlist, ratings, viewing history, and watch time.
          </p>
        </div>
      </div>

      {combinedError && (
        <ErrorMessage
          title="Could not load dashboard data"
          message={combinedError}
          onRetry={handleRetryAll}
        />
      )}

      {isLoading ? (
        <LoadingState label="Loading collection overview..." />
      ) : combinedError && !statistics && movies.length === 0 ? null : (
        <>
          {/* Summary Stat Cards */}
          <section aria-label="Collection summary metrics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard
                label="Total Movies"
                value={statistics ? statistics.totalMovies : 0}
                helperText={
                  statistics && statistics.favoriteMovies > 0
                    ? `${statistics.favoriteMovies} favorite${statistics.favoriteMovies === 1 ? '' : 's'}`
                    : 'Stored in collection'
                }
                icon={Film}
                accent="primary"
              />
              <StatCard
                label="Watched"
                value={statistics ? statistics.watchedMovies : 0}
                helperText="Completed titles"
                icon={CheckCircle2}
                accent="emerald"
              />
              <StatCard
                label="Watchlist"
                value={statistics ? statistics.watchlistMovies : 0}
                helperText={
                  statistics
                    ? `${statistics.plannedMovies} planned · ${statistics.watchingMovies} watching`
                    : 'Planned & watching'
                }
                icon={Bookmark}
                accent="sky"
              />
              <StatCard
                label="Average Rating"
                value={
                  statistics && statistics.ratedMovies > 0
                    ? `${statistics.averageRating} / 10`
                    : '—'
                }
                helperText={
                  statistics && statistics.ratedMovies > 0
                    ? `Across ${statistics.ratedMovies} rated movie${statistics.ratedMovies === 1 ? '' : 's'}`
                    : 'No ratings recorded yet'
                }
                icon={Star}
                accent="rating"
              />
              <StatCard
                label="Total Watch Time"
                value={statistics ? statistics.totalWatchTime.formatted : '0h 0m'}
                helperText={
                  statistics
                    ? `${statistics.totalWatchTime.totalMinutes} mins watched`
                    : 'From watched movies'
                }
                icon={Clock}
                accent="default"
              />
            </div>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GenreDistributionChart data={statistics?.genreDistribution ?? []} />
            <ViewingActivityChart data={statistics?.viewingActivity ?? []} />
          </section>

          {/* Recently Added */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-cinema-text">Recently Added</h2>
                <p className="text-xs text-cinema-muted">
                  Latest titles added to your personal collection
                </p>
              </div>
              {movies.length > 0 && (
                <Link
                  to="/movies"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-cinema-primary transition hover:text-cinema-primary-hover"
                >
                  <span>View all movies</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            {moviesLoading ? (
              <LoadingState label="Loading recent movies..." />
            ) : recentlyAdded.length === 0 ? (
              <EmptyState
                title="Your collection is empty"
                description="Start building your personal movie watchlist by adding your first movie."
                actionLabel="Add your first movie"
                onAction={openAddMovieModal}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                {recentlyAdded.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
