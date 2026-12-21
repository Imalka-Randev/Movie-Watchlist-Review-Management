import { useCallback, useEffect, useId, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit3,
  Film,
  Heart,
  Save,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { deleteMovie, fetchMovieById, updateMovie } from '../services/movieApi.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  MOVIE_STATUSES,
  RATING_OPTIONS,
  STATUS_BADGE_STYLES,
  formatDisplayDate,
  formatDuration,
  getStatusLabel,
} from '../utils/movieConstants.js';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal.jsx';

export const MovieDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openEditMovieModal, notifyDataChanged, refreshKey } = useOutletContext();
  const reviewFormId = useId();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [favoriteUpdating, setFavoriteUpdating] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Inline rating & review state
  const [ratingInput, setRatingInput] = useState('');
  const [reviewInput, setReviewInput] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewSavedNotice, setReviewSavedNotice] = useState(false);

  // Delete confirmation state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const syncInlineInputs = (movieData) => {
    setRatingInput(movieData?.rating != null ? String(movieData.rating) : '');
    setReviewInput(movieData?.review ?? '');
  };

  const loadMovie = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      setActionError(null);
      setImageError(false);

      try {
        const response = await fetchMovieById(id, { signal });
        const data = response?.data ?? null;
        setMovie(data);
        syncInlineInputs(data);
      } catch (err) {
        const message = getApiErrorMessage(err, 'Unable to load movie details.');
        if (message) {
          setError(message);
        }
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadMovie(controller.signal);
    return () => controller.abort();
  }, [loadMovie, refreshKey]);

  useEffect(() => {
    if (movie?.title) {
      document.title = `${movie.title} | Movie Watchlist`;
    }
  }, [movie?.title]);

  const handleStatusChange = async (nextStatus) => {
    if (!movie || movie.status === nextStatus || statusUpdating) return;
    setActionError(null);
    setStatusUpdating(true);

    try {
      const response = await updateMovie(movie.id, { status: nextStatus });
      const updated = response?.data;
      setMovie(updated);
      syncInlineInputs(updated);
      notifyDataChanged(`Status updated to ${getStatusLabel(nextStatus)}.`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update watch status.'));
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!movie || favoriteUpdating) return;
    setActionError(null);
    setFavoriteUpdating(true);
    const nextFavorite = !movie.isFavorite;

    try {
      const response = await updateMovie(movie.id, { isFavorite: nextFavorite });
      const updated = response?.data;
      setMovie(updated);
      notifyDataChanged(
        nextFavorite ? 'Added to favorites.' : 'Removed from favorites.'
      );
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update favorite status.'));
    } finally {
      setFavoriteUpdating(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!movie || reviewSaving) return;

    setActionError(null);
    setReviewSavedNotice(false);
    setReviewSaving(true);

    const payload = {
      rating: ratingInput === '' ? null : Number(ratingInput),
      review: reviewInput.trim(),
    };

    try {
      const response = await updateMovie(movie.id, payload);
      const updated = response?.data;
      setMovie(updated);
      syncInlineInputs(updated);
      setReviewSavedNotice(true);
      notifyDataChanged('Rating and review saved.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to save rating and review.'));
    } finally {
      setReviewSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!movie || deleting) return;
    setDeleting(true);
    setDeleteError(null);

    try {
      await deleteMovie(movie.id);
      setDeleteModalOpen(false);
      notifyDataChanged(`"${movie.title}" deleted from your collection.`);
      navigate('/movies', { replace: true });
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, 'Failed to delete movie.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading movie details..." />;
  }

  if (error || !movie) {
    return (
      <div className="space-y-5">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-cinema-muted transition hover:text-cinema-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Movies</span>
        </Link>

        <ErrorMessage
          title="Movie not found"
          message={error || 'This movie record could not be located.'}
          onRetry={() => loadMovie()}
        />
      </div>
    );
  }

  const hasPoster = Boolean(movie.posterUrl) && !imageError;
  const formattedDuration = formatDuration(movie.duration);
  const formattedAddedDate = formatDisplayDate(movie.addedDate);
  const formattedWatchedDate = formatDisplayDate(movie.watchedDate);
  const statusStyle =
    STATUS_BADGE_STYLES[movie.status] || 'bg-slate-500/15 text-slate-300 border-slate-500/30';

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/movies"
          className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-cinema-muted transition hover:text-cinema-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Movies</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={favoriteUpdating}
            aria-pressed={movie.isFavorite}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition disabled:opacity-60 cursor-pointer ${
              movie.isFavorite
                ? 'border-cinema-primary/50 bg-cinema-primary/15 text-cinema-primary hover:bg-cinema-primary/25'
                : 'border-cinema-border bg-cinema-surface text-cinema-text hover:bg-cinema-surface-elevated'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{movie.isFavorite ? 'Favorited' : 'Mark Favorite'}</span>
          </button>

          <button
            type="button"
            onClick={() => openEditMovieModal(movie)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-cinema-border bg-cinema-surface px-3.5 py-2 text-sm font-medium text-cinema-text transition hover:bg-cinema-surface-elevated cursor-pointer"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>Edit Movie</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDeleteError(null);
              setDeleteModalOpen(true);
            }}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-cinema-primary/40 bg-cinema-primary/10 px-3.5 py-2 text-sm font-medium text-cinema-primary transition hover:bg-cinema-primary hover:text-cinema-text cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {actionError && (
        <ErrorMessage
          title="Could not save change"
          message={actionError}
        />
      )}

      {/* Main Details Card */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-cinema-border/70 bg-cinema-surface p-5 sm:p-6 lg:grid-cols-12">
        {/* Poster Column */}
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-cinema-border/70 bg-cinema-bg">
            {hasPoster ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#243044] via-[#1c2940] to-[#101827] p-6 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cinema-text/80">
                  <Film className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-cinema-text">{movie.title}</p>
                {movie.genre && (
                  <p className="mt-1 text-xs text-cinema-muted">{movie.genre}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Metadata Column */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-8 xl:col-span-9">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle}`}
              >
                {getStatusLabel(movie.status)}
              </span>

              {typeof movie.rating === 'number' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-cinema-rating/35 bg-cinema-rating/15 px-3 py-1 text-xs font-semibold text-cinema-rating">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{movie.rating} / 10</span>
                </span>
              )}

              {movie.isFavorite && (
                <span className="inline-flex items-center gap-1 rounded-full border border-cinema-primary/35 bg-cinema-primary/15 px-3 py-1 text-xs font-semibold text-cinema-primary">
                  <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Favorite</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
              {movie.title}
            </h1>

            {/* Metadata Grid */}
            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-cinema-border/60 bg-cinema-bg/60 p-4 text-sm sm:grid-cols-2 xl:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-cinema-muted">Genre</dt>
                <dd className="mt-0.5 font-medium text-cinema-text">
                  {movie.genre || 'Uncategorized'}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cinema-muted">Release Year</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-cinema-text">
                  <Calendar className="h-3.5 w-3.5 text-cinema-muted" aria-hidden="true" />
                  <span>{movie.releaseYear ?? '—'}</span>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cinema-muted">Duration</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-cinema-text">
                  <Clock className="h-3.5 w-3.5 text-cinema-muted" aria-hidden="true" />
                  <span>
                    {formattedDuration ? `${formattedDuration} (${movie.duration} min)` : '—'}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cinema-muted">Director</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-cinema-text">
                  <User className="h-3.5 w-3.5 text-cinema-muted" aria-hidden="true" />
                  <span>{movie.director || '—'}</span>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cinema-muted">Added Date</dt>
                <dd className="mt-0.5 font-medium text-cinema-text">
                  {formattedAddedDate || '—'}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cinema-muted">Watched Date</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-cinema-text">
                  {formattedWatchedDate ? (
                    <>
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{formattedWatchedDate}</span>
                    </>
                  ) : (
                    <span className="text-cinema-muted">Not completed yet</span>
                  )}
                </dd>
              </div>
            </dl>

            {/* Description */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-cinema-muted">
                Description
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-cinema-text/90">
                {movie.description || 'No description added for this movie yet.'}
              </p>
            </div>
          </div>

          {/* Watch Status Switcher */}
          <div className="border-t border-cinema-border/70 pt-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-cinema-muted">
              Watch Status
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Change watch status">
              {MOVIE_STATUSES.map((option) => {
                const isActive = movie.status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={statusUpdating}
                    aria-pressed={isActive}
                    onClick={() => handleStatusChange(option.value)}
                    className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition disabled:opacity-60 cursor-pointer ${
                      isActive
                        ? 'border-cinema-primary bg-cinema-primary text-cinema-text'
                        : 'border-cinema-border bg-cinema-bg text-cinema-muted hover:bg-cinema-surface-elevated hover:text-cinema-text'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Personal Rating & Review Editor */}
      <section className="rounded-2xl border border-cinema-border/70 bg-cinema-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-cinema-text">
              Personal Rating &amp; Review
            </h2>
            <p className="text-xs text-cinema-muted">
              Rate this movie from 1 to 10 and keep your personal review up to date.
            </p>
          </div>
          {reviewSavedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Saved
            </span>
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div className="max-w-xs">
            <label
              htmlFor={`${reviewFormId}-rating`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Personal Rating (1–10)
            </label>
            <div className="relative">
              <select
                id={`${reviewFormId}-rating`}
                value={ratingInput}
                onChange={(event) => {
                  setRatingInput(event.target.value);
                  setReviewSavedNotice(false);
                }}
                className="h-10 w-full appearance-none rounded-lg border border-cinema-border bg-cinema-bg pl-3.5 pr-9 text-sm text-cinema-text cursor-pointer"
              >
                <option value="">Not rated</option>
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

          <div>
            <label
              htmlFor={`${reviewFormId}-review`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Personal Review
            </label>
            <textarea
              id={`${reviewFormId}-review`}
              rows={4}
              value={reviewInput}
              onChange={(event) => {
                setReviewInput(event.target.value);
                setReviewSavedNotice(false);
              }}
              placeholder="Write your thoughts, favorite scenes, or takeaway..."
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={reviewSaving}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-cinema-primary px-5 py-2 text-sm font-semibold text-cinema-text transition hover:bg-cinema-primary-hover disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{reviewSaving ? 'Saving...' : 'Save Rating & Review'}</span>
            </button>
          </div>
        </form>
      </section>

      <ConfirmDeleteModal
        isOpen={deleteModalOpen}
        movieTitle={movie.title}
        deleting={deleting}
        error={deleteError}
        onCancel={() => {
          if (!deleting) setDeleteModalOpen(false);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
