import { useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';
import { useMovies } from '../hooks/useMovies.js';
import { MovieCard } from '../components/MovieCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

export const FavoritesPage = () => {
  const { openAddMovieModal, refreshKey } = useOutletContext();

  const { movies, loading, error, refetch } = useMovies({}, refreshKey);

  const favoriteMovies = useMemo(
    () => movies.filter((movie) => movie.isFavorite === true),
    [movies]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
            Favorites
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Your top standout titles marked as favorites across your collection.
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

      {!loading && !error && favoriteMovies.length > 0 && (
        <p className="inline-flex items-center gap-2 text-sm text-cinema-muted">
          <Heart className="h-4 w-4 fill-current text-cinema-primary" aria-hidden="true" />
          <span>
            <span className="font-semibold text-cinema-text">{favoriteMovies.length}</span>{' '}
            favorite {favoriteMovies.length === 1 ? 'movie' : 'movies'}
          </span>
        </p>
      )}

      {error && (
        <ErrorMessage
          title="Failed to load favorites"
          message={error}
          onRetry={refetch}
        />
      )}

      {loading ? (
        <LoadingState label="Loading favorite movies..." />
      ) : !error && favoriteMovies.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            icon={Heart}
            title="No favorite movies yet"
            description="Open any movie's details page and toggle Mark Favorite to highlight your favorites here."
            actionLabel="Add Movie"
            onAction={openAddMovieModal}
          />
          {movies.length > 0 && (
            <div className="text-center">
              <Link
                to="/movies"
                className="text-sm font-medium text-cinema-primary hover:text-cinema-primary-hover"
              >
                Browse All Movies to pick favorites
              </Link>
            </div>
          )}
        </div>
      ) : !error ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {favoriteMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              showWatchedDate={movie.status === 'WATCHED'}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};
