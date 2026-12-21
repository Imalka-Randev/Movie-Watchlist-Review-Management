import { useEffect, useId, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ChevronDown, Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useMovies } from '../hooks/useMovies.js';
import { MovieCard } from '../components/MovieCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import {
  COMMON_GENRES,
  MOVIE_STATUSES,
  RATING_OPTIONS,
} from '../utils/movieConstants.js';

const INITIAL_FILTERS = {
  title: '',
  genre: '',
  releaseYear: '',
  status: '',
  rating: '',
};

export const AllMoviesPage = () => {
  const { openAddMovieModal, refreshKey } = useOutletContext();
  const filterIdPrefix = useId();

  const [inputs, setInputs] = useState(INITIAL_FILTERS);
  const [debouncedText, setDebouncedText] = useState({
    title: '',
    genre: '',
    releaseYear: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedText({
        title: inputs.title.trim(),
        genre: inputs.genre.trim(),
        releaseYear: inputs.releaseYear.trim(),
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [inputs.title, inputs.genre, inputs.releaseYear]);

  // All filtering is executed by the backend GET /api/movies query params
  const apiFilters = useMemo(() => {
    const query = {};
    if (debouncedText.title) query.title = debouncedText.title;
    if (debouncedText.genre) query.genre = debouncedText.genre;
    if (/^\d{4}$/.test(debouncedText.releaseYear)) {
      query.releaseYear = debouncedText.releaseYear;
    }
    if (inputs.status) query.status = inputs.status;
    if (inputs.rating) query.rating = inputs.rating;
    return query;
  }, [debouncedText, inputs.status, inputs.rating]);

  const { movies, loading, error, refetch } = useMovies(apiFilters, refreshKey);

  const hasActiveFilters = Object.values(inputs).some((value) => value.trim() !== '');

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setInputs(INITIAL_FILTERS);
    setDebouncedText({ title: '', genre: '', releaseYear: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 id="all-movies-heading" tabIndex={-1} className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
            All Movies
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Search and filter your movie collection directly through the backend API.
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

      {/* Search & Filter Panel */}
      <section
        aria-label="Search and filter movies"
        className="rounded-xl border border-cinema-border/70 bg-cinema-surface p-4 sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-cinema-text">
            <SlidersHorizontal className="h-4 w-4 text-cinema-muted" aria-hidden="true" />
            <span>Search &amp; Filters</span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-cinema-muted transition hover:bg-cinema-bg hover:text-cinema-text cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Title search */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor={`${filterIdPrefix}-title`}
              className="mb-1 block text-xs font-medium text-cinema-muted"
            >
              Search Title
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted"
                aria-hidden="true"
              />
              <input
                id={`${filterIdPrefix}-title`}
                name="title"
                type="search"
                value={inputs.title}
                onChange={handleInputChange}
                placeholder="Search by title..."
                className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg pl-9 pr-3 text-sm text-cinema-text placeholder:text-cinema-muted/70"
              />
            </div>
          </div>

          {/* Genre filter */}
          <div>
            <label
              htmlFor={`${filterIdPrefix}-genre`}
              className="mb-1 block text-xs font-medium text-cinema-muted"
            >
              Genre
            </label>
            <input
              id={`${filterIdPrefix}-genre`}
              name="genre"
              type="text"
              list={`${filterIdPrefix}-genre-options`}
              value={inputs.genre}
              onChange={handleInputChange}
              placeholder="All genres"
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
            <datalist id={`${filterIdPrefix}-genre-options`}>
              {COMMON_GENRES.map((genre) => (
                <option key={genre} value={genre} />
              ))}
            </datalist>
          </div>

          {/* Release Year filter */}
          <div>
            <label
              htmlFor={`${filterIdPrefix}-year`}
              className="mb-1 block text-xs font-medium text-cinema-muted"
            >
              Release Year
            </label>
            <input
              id={`${filterIdPrefix}-year`}
              name="releaseYear"
              type="number"
              min="1888"
              max={new Date().getFullYear() + 5}
              value={inputs.releaseYear}
              onChange={handleInputChange}
              placeholder="e.g. 2010"
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
          </div>

          {/* Status filter */}
          <div>
            <label
              htmlFor={`${filterIdPrefix}-status`}
              className="mb-1 block text-xs font-medium text-cinema-muted"
            >
              Status
            </label>
            <div className="relative">
              <select
                id={`${filterIdPrefix}-status`}
                name="status"
                value={inputs.status}
                onChange={handleInputChange}
                className="h-10 w-full appearance-none rounded-lg border border-cinema-border bg-cinema-bg pl-3 pr-9 text-sm text-cinema-text cursor-pointer"
              >
                <option value="">All statuses</option>
                {MOVIE_STATUSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Rating filter */}
          <div>
            <label
              htmlFor={`${filterIdPrefix}-rating`}
              className="mb-1 block text-xs font-medium text-cinema-muted"
            >
              Rating
            </label>
            <div className="relative">
              <select
                id={`${filterIdPrefix}-rating`}
                name="rating"
                value={inputs.rating}
                onChange={handleInputChange}
                className="h-10 w-full appearance-none rounded-lg border border-cinema-border bg-cinema-bg pl-3 pr-9 text-sm text-cinema-text cursor-pointer"
              >
                <option value="">All ratings</option>
                {RATING_OPTIONS.map((score) => (
                  <option key={score} value={score}>
                    {score} / 10
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Results count */}
      {!loading && !error && (
        <p aria-live="polite" className="text-sm text-cinema-muted">
          Showing <span className="font-semibold text-cinema-text">{movies.length}</span>{' '}
          {movies.length === 1 ? 'movie' : 'movies'}
          {hasActiveFilters ? ' matching your filters' : ' in your collection'}
        </p>
      )}

      {error && (
        <ErrorMessage
          title="Failed to load movies"
          message={error}
          onRetry={refetch}
        />
      )}

      {loading ? (
        <LoadingState label="Fetching movies..." />
      ) : !error && movies.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={Search}
            title="No movies match your filters"
            description="Try adjusting your title search or clearing one of the active filters."
            actionLabel="Clear filters"
            onAction={handleClearFilters}
          />
        ) : (
          <EmptyState
            title="No movies in your collection yet"
            description="Add your first movie manually to start tracking ratings, reviews, and watchlist status."
            actionLabel="Add Movie"
            onAction={openAddMovieModal}
          />
        )
      ) : !error ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : null}
    </div>
  );
};
