import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { createMovie, updateMovie } from '../services/movieApi.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import { COMMON_GENRES, MOVIE_STATUSES, RATING_OPTIONS } from '../utils/movieConstants.js';

const EMPTY_FORM = {
  title: '',
  releaseYear: '',
  genre: '',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: '',
  review: '',
  isFavorite: false,
  watchedDate: '',
};

const movieToFormState = (movie) => {
  if (!movie) return EMPTY_FORM;
  return {
    title: movie.title ?? '',
    releaseYear: movie.releaseYear != null ? String(movie.releaseYear) : '',
    genre: movie.genre ?? '',
    duration: movie.duration != null ? String(movie.duration) : '',
    director: movie.director ?? '',
    posterUrl: movie.posterUrl ?? '',
    description: movie.description ?? '',
    status: movie.status || 'PLANNED',
    rating: movie.rating != null ? String(movie.rating) : '',
    review: movie.review ?? '',
    isFavorite: Boolean(movie.isFavorite),
    watchedDate: movie.watchedDate ?? '',
  };
};

export const MovieFormModal = ({
  isOpen,
  mode = 'add',
  initialMovie = null,
  onClose,
  onSaved,
}) => {
  const isEditMode = mode === 'edit' && Boolean(initialMovie?.id);
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const fieldPrefix = useId();

  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setForm(isEditMode ? movieToFormState(initialMovie) : EMPTY_FORM);
      setError(null);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, isEditMode, initialMovie]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = '';
      if (isOpen) {
        onClose();
      }
    };

    dialog.addEventListener('close', handleNativeClose);
    return () => dialog.removeEventListener('close', handleNativeClose);
  }, [isOpen, onClose]);

  const isPointerOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const handlePointerDown = (event) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current = isPointerOutside(event, dialog);
  };

  const handlePointerUp = (event) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pressedOutsideRef.current && isPointerOutside(event, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validateClientForm = () => {
    if (!form.title.trim()) {
      return 'Title is required.';
    }

    if (form.releaseYear.trim() !== '') {
      const year = Number(form.releaseYear);
      const maxYear = new Date().getFullYear() + 5;
      if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
        return `Release year must be a whole number between 1888 and ${maxYear}.`;
      }
    }

    if (form.duration.trim() !== '') {
      const minutes = Number(form.duration);
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
        return 'Duration must be a whole number between 1 and 1440 minutes.';
      }
    }

    if (form.posterUrl.trim() !== '') {
      try {
        const parsed = new URL(form.posterUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return 'Poster URL must start with http:// or https://.';
        }
      } catch {
        return 'Poster URL must be a valid URL.';
      }
    }

    return null;
  };

  const buildPayload = () => {
    const payload = {
      title: form.title.trim(),
      genre: form.genre.trim(),
      director: form.director.trim(),
      posterUrl: form.posterUrl.trim(),
      description: form.description.trim(),
      status: form.status,
      review: form.review.trim(),
      isFavorite: form.isFavorite,
    };

    if (form.releaseYear.trim() !== '') {
      payload.releaseYear = Number(form.releaseYear);
    } else if (isEditMode) {
      payload.releaseYear = null;
    }

    if (form.duration.trim() !== '') {
      payload.duration = Number(form.duration);
    } else if (isEditMode) {
      payload.duration = null;
    }

    if (form.rating !== '') {
      payload.rating = Number(form.rating);
    } else if (isEditMode) {
      payload.rating = null;
    }

    const trimmedWatchedDate = form.watchedDate.trim();
    if (trimmedWatchedDate !== '') {
      if (isEditMode && form.status !== 'WATCHED' && initialMovie?.status === 'WATCHED' && trimmedWatchedDate === (initialMovie?.watchedDate ?? '')) {
        payload.watchedDate = null;
      } else {
        payload.watchedDate = trimmedWatchedDate;
      }
    } else if (isEditMode) {
      const transitioningToWatched =
        form.status === 'WATCHED' && initialMovie?.status !== 'WATCHED';
      if (!transitioningToWatched) {
        payload.watchedDate = null;
      }
    }

    return payload;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    const validationError = validateClientForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    const payload = buildPayload();

    try {
      const response = isEditMode
        ? await updateMovie(initialMovie.id, payload)
        : await createMovie(payload);

      setForm(EMPTY_FORM);
      onSaved?.(response?.data, isEditMode ? 'edit' : 'add');
      onClose();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          isEditMode
            ? 'Failed to update movie. Please check your inputs.'
            : 'Failed to add movie. Please check your inputs.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setError(null);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="m-auto w-[min(92vw,42rem)] max-h-[90vh] overflow-y-auto rounded-2xl border border-cinema-border bg-cinema-surface p-0 text-cinema-text shadow-2xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-cinema-border bg-cinema-surface px-6 py-4">
        <h1 id={titleId} className="text-lg font-semibold text-cinema-text">
          {isEditMode ? 'Edit Movie' : 'Add Movie'}
        </h1>
        <button
          type="button"
          onClick={handleCancel}
          aria-label={isEditMode ? 'Close edit movie dialog' : 'Close add movie dialog'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-cinema-muted transition hover:bg-cinema-bg hover:text-cinema-text cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-cinema-primary/40 bg-cinema-primary/15 px-4 py-3 text-sm text-cinema-text"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor={`${fieldPrefix}-title`}
            className="mb-1.5 block text-sm font-medium text-cinema-text"
          >
            Title <span className="text-cinema-primary">*</span>
          </label>
          <input
            id={`${fieldPrefix}-title`}
            name="title"
            type="text"
            required
            autoFocus
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Inception"
            className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${fieldPrefix}-genre`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Genre
            </label>
            <input
              id={`${fieldPrefix}-genre`}
              name="genre"
              type="text"
              list={`${fieldPrefix}-genre-list`}
              value={form.genre}
              onChange={handleChange}
              placeholder="e.g. Sci-Fi"
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
            <datalist id={`${fieldPrefix}-genre-list`}>
              {COMMON_GENRES.map((genre) => (
                <option key={genre} value={genre} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor={`${fieldPrefix}-releaseYear`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Release Year
            </label>
            <input
              id={`${fieldPrefix}-releaseYear`}
              name="releaseYear"
              type="number"
              min="1888"
              max={new Date().getFullYear() + 5}
              value={form.releaseYear}
              onChange={handleChange}
              placeholder="e.g. 2010"
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor={`${fieldPrefix}-status`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Status
            </label>
            <div className="relative">
              <select
                id={`${fieldPrefix}-status`}
                name="status"
                value={form.status}
                onChange={handleChange}
                className="h-10 w-full appearance-none rounded-lg border border-cinema-border bg-cinema-bg pl-3.5 pr-9 text-sm text-cinema-text cursor-pointer"
              >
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

          <div>
            <label
              htmlFor={`${fieldPrefix}-rating`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Rating (1–10)
            </label>
            <div className="relative">
              <select
                id={`${fieldPrefix}-rating`}
                name="rating"
                value={form.rating}
                onChange={handleChange}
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
              htmlFor={`${fieldPrefix}-duration`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Duration (min)
            </label>
            <input
              id={`${fieldPrefix}-duration`}
              name="duration"
              type="number"
              min="1"
              max="1440"
              value={form.duration}
              onChange={handleChange}
              placeholder="e.g. 148"
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${fieldPrefix}-director`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Director
            </label>
            <input
              id={`${fieldPrefix}-director`}
              name="director"
              type="text"
              value={form.director}
              onChange={handleChange}
              placeholder="e.g. Christopher Nolan"
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
            />
          </div>

          <div>
            <label
              htmlFor={`${fieldPrefix}-watchedDate`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Watched Date
            </label>
            <input
              id={`${fieldPrefix}-watchedDate`}
              name="watchedDate"
              type="date"
              aria-describedby={`${fieldPrefix}-watchedDate-hint`}
              value={form.watchedDate}
              onChange={handleChange}
              className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text"
            />
            <p
              id={`${fieldPrefix}-watchedDate-hint`}
              className="mt-1 text-[11px] text-cinema-muted"
            >
              Auto-fills with today&apos;s date when status is Watched.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor={`${fieldPrefix}-posterUrl`}
            className="mb-1.5 block text-sm font-medium text-cinema-text"
          >
            Poster URL
          </label>
          <input
            id={`${fieldPrefix}-posterUrl`}
            name="posterUrl"
            type="url"
            value={form.posterUrl}
            onChange={handleChange}
            placeholder="https://example.com/poster.jpg"
            className="h-10 w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
          />
        </div>

        <div>
          <label
            htmlFor={`${fieldPrefix}-description`}
            className="mb-1.5 block text-sm font-medium text-cinema-text"
          >
            Description
          </label>
          <textarea
            id={`${fieldPrefix}-description`}
            name="description"
            rows={2}
            value={form.description}
            onChange={handleChange}
            placeholder="Short movie synopsis..."
            className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
          />
        </div>

        <div>
          <label
            htmlFor={`${fieldPrefix}-review`}
            className="mb-1.5 block text-sm font-medium text-cinema-text"
          >
            Personal Review
          </label>
          <textarea
            id={`${fieldPrefix}-review`}
            name="review"
            rows={3}
            value={form.review}
            onChange={handleChange}
            placeholder="Share your personal thoughts..."
            className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
          />
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <input
            id={`${fieldPrefix}-isFavorite`}
            name="isFavorite"
            type="checkbox"
            checked={form.isFavorite}
            onChange={handleChange}
            className="h-4 w-4 rounded border-cinema-border bg-cinema-bg accent-cinema-primary"
          />
          <label
            htmlFor={`${fieldPrefix}-isFavorite`}
            className="text-sm font-medium text-cinema-text"
          >
            Mark as favorite
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-cinema-border pt-4">
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="min-h-10 rounded-lg border border-cinema-border bg-cinema-bg px-4 py-2 text-sm font-medium text-cinema-text transition hover:bg-cinema-surface-elevated disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-10 rounded-lg bg-cinema-primary px-5 py-2 text-sm font-semibold text-cinema-text transition hover:bg-cinema-primary-hover disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? isEditMode
                ? 'Updating...'
                : 'Saving...'
              : isEditMode
                ? 'Save Changes'
                : 'Save Movie'}
          </button>
        </div>
      </form>
    </dialog>
  );
};
