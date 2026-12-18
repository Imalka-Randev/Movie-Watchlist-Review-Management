import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { createMovie } from '../services/movieApi.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import { COMMON_GENRES, MOVIE_STATUSES, RATING_OPTIONS } from '../utils/movieConstants.js';

const INITIAL_FORM = {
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

export const AddMovieModal = ({ isOpen, onClose, onMovieCreated }) => {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const fieldPrefix = useId();

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      setError(null);
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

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
    }
    if (form.duration.trim() !== '') {
      payload.duration = Number(form.duration);
    }
    if (form.rating !== '') {
      payload.rating = Number(form.rating);
    }
    if (form.watchedDate.trim() !== '') {
      payload.watchedDate = form.watchedDate.trim();
    }

    try {
      const response = await createMovie(payload);
      setForm(INITIAL_FORM);
      onMovieCreated?.(response?.data);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add movie. Please check your inputs.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setForm(INITIAL_FORM);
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
          Add Movie
        </h1>
        <button
          type="button"
          onClick={handleCancel}
          aria-label="Close add movie dialog"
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
            className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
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
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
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
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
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
            <select
              id={`${fieldPrefix}-status`}
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text"
            >
              {MOVIE_STATUSES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${fieldPrefix}-rating`}
              className="mb-1.5 block text-sm font-medium text-cinema-text"
            >
              Rating (1–10)
            </label>
            <select
              id={`${fieldPrefix}-rating`}
              name="rating"
              value={form.rating}
              onChange={handleChange}
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text"
            >
              <option value="">Not rated</option>
              {RATING_OPTIONS.map((score) => (
                <option key={score} value={score}>
                  {score} / 10
                </option>
              ))}
            </select>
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
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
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
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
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
              value={form.watchedDate}
              onChange={handleChange}
              className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text"
            />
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
            className="w-full rounded-lg border border-cinema-border bg-cinema-bg px-3.5 py-2.5 text-sm text-cinema-text placeholder:text-cinema-muted/70"
          />
        </div>

        <div>
          <label
            htmlFor={`${fieldPrefix}-description`}
            className="mb-1.5 block text-sm font-medium text-cinema-text"
          >
            Summary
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
            rows={2}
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
            {submitting ? 'Saving...' : 'Save Movie'}
          </button>
        </div>
      </form>
    </dialog>
  );
};
