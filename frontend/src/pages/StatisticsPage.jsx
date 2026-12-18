import { useOutletContext } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  Clock,
  Film,
  Heart,
  Star,
} from 'lucide-react';
import { useStatistics } from '../hooks/useStatistics.js';
import { StatCard } from '../components/StatCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { GenreDistributionChart } from '../components/charts/GenreDistributionChart.jsx';
import { ViewingActivityChart } from '../components/charts/ViewingActivityChart.jsx';

export const StatisticsPage = () => {
  const { openAddMovieModal, refreshKey } = useOutletContext();
  const { statistics, loading, error, refetch } = useStatistics(refreshKey);

  const totalMovies = statistics?.totalMovies ?? 0;

  const getPercentage = (count) => {
    if (!totalMovies) return 0;
    return Math.round((count / totalMovies) * 100);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
          Statistics &amp; Viewing Insights
        </h1>
        <p className="mt-1 text-sm text-cinema-muted">
          Analytics computed live from your stored movie collection, ratings, and watch history.
        </p>
      </div>

      {error && (
        <ErrorMessage
          title="Failed to load statistics"
          message={error}
          onRetry={refetch}
        />
      )}

      {loading ? (
        <LoadingState label="Calculating viewing statistics..." />
      ) : !error && totalMovies === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No statistics available yet"
          description="Add movies, mark them as watched, and record ratings to generate charts and viewing insights."
          actionLabel="Add your first movie"
          onAction={openAddMovieModal}
        />
      ) : !error && statistics ? (
        <>
          {/* Summary Metric Cards */}
          <section aria-label="Collection statistics summary">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard
                label="Total Collection"
                value={statistics.totalMovies}
                helperText="All saved titles"
                icon={Film}
                accent="primary"
              />
              <StatCard
                label="Watched"
                value={statistics.watchedMovies}
                helperText={`${getPercentage(statistics.watchedMovies)}% of collection`}
                icon={CheckCircle2}
                accent="emerald"
              />
              <StatCard
                label="Watchlist"
                value={statistics.watchlistMovies}
                helperText={`${statistics.plannedMovies} planned · ${statistics.watchingMovies} watching`}
                icon={Bookmark}
                accent="sky"
              />
              <StatCard
                label="Favorites"
                value={statistics.favoriteMovies}
                helperText={`${getPercentage(statistics.favoriteMovies)}% favorited`}
                icon={Heart}
                accent="primary"
              />
              <StatCard
                label="Average Rating"
                value={
                  statistics.ratedMovies > 0 ? `${statistics.averageRating} / 10` : '—'
                }
                helperText={
                  statistics.ratedMovies > 0
                    ? `${statistics.ratedMovies} rated`
                    : 'No ratings yet'
                }
                icon={Star}
                accent="rating"
              />
              <StatCard
                label="Total Watch Time"
                value={statistics.totalWatchTime.formatted}
                helperText={`${statistics.totalWatchTime.totalMinutes} minutes`}
                icon={Clock}
                accent="default"
              />
            </div>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GenreDistributionChart data={statistics.genreDistribution} />
            <ViewingActivityChart data={statistics.viewingActivity} />
          </section>

          {/* Status Distribution & Genre Table */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Status Breakdown */}
            <div className="rounded-xl border border-cinema-border/70 bg-cinema-surface p-5">
              <h2 className="text-base font-semibold text-cinema-text">
                Watch Status Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-cinema-muted">
                Distribution of movies across Watched, Watching, and Planned
              </p>

              <div className="mt-5 space-y-4">
                {[
                  {
                    label: 'Watched',
                    count: statistics.watchedMovies,
                    barColor: 'bg-emerald-400',
                  },
                  {
                    label: 'Currently Watching',
                    count: statistics.watchingMovies,
                    barColor: 'bg-amber-400',
                  },
                  {
                    label: 'Planned',
                    count: statistics.plannedMovies,
                    barColor: 'bg-sky-400',
                  },
                ].map((row) => {
                  const pct = getPercentage(row.count);
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-cinema-text">{row.label}</span>
                        <span className="text-cinema-muted">
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-cinema-bg">
                        <div
                          className={`h-full rounded-full ${row.barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Accessible Genre Breakdown Table */}
            <div className="rounded-xl border border-cinema-border/70 bg-cinema-surface p-5">
              <h2 className="text-base font-semibold text-cinema-text">
                Top Genres Summary
              </h2>
              <p className="mt-0.5 text-xs text-cinema-muted">
                Exact counts per genre in your collection
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Movies count per genre</caption>
                  <thead>
                    <tr className="border-b border-cinema-border text-xs uppercase tracking-wide text-cinema-muted">
                      <th scope="col" className="py-2 pr-4 font-medium">
                        Genre
                      </th>
                      <th scope="col" className="py-2 pr-4 font-medium">
                        Movies
                      </th>
                      <th scope="col" className="py-2 text-right font-medium">
                        Share
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cinema-border/50">
                    {statistics.genreDistribution.map((item) => (
                      <tr key={item.genre}>
                        <td className="py-2.5 pr-4 font-medium text-cinema-text">
                          {item.genre}
                        </td>
                        <td className="py-2.5 pr-4 text-cinema-muted">{item.count}</td>
                        <td className="py-2.5 text-right text-cinema-muted">
                          {getPercentage(item.count)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};
