import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Film, Heart, Star } from 'lucide-react';
import {
  STATUS_BADGE_STYLES,
  formatDisplayDate,
  formatDuration,
  getStatusLabel,
} from '../utils/movieConstants.js';

const POSTER_GRADIENTS = [
  'from-[#243044] via-[#1c2940] to-[#101827]',
  'from-[#3a1f2d] via-[#261a29] to-[#101827]',
  'from-[#1e3536] via-[#182931] to-[#101827]',
  'from-[#2c2547] via-[#1f1e38] to-[#101827]',
];

const getGradientForTitle = (title = '') => {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) % POSTER_GRADIENTS.length;
  }
  return POSTER_GRADIENTS[Math.abs(hash) % POSTER_GRADIENTS.length];
};

export const MovieCard = ({ movie, showWatchedDate = false }) => {
  const [imageError, setImageError] = useState(false);

  const hasPoster = Boolean(movie.posterUrl) && !imageError;
  const formattedDuration = formatDuration(movie.duration);
  const formattedWatchedDate = showWatchedDate ? formatDisplayDate(movie.watchedDate) : null;
  const statusStyle =
    STATUS_BADGE_STYLES[movie.status] || 'bg-slate-500/15 text-slate-300 border-slate-500/30';

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-cinema-border/70 bg-cinema-surface shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-cinema-primary/60 focus-within:ring-2 focus-within:ring-cinema-rating">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-cinema-bg">
        {hasPoster ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-5 text-center ${getGradientForTitle(
              movie.title
            )}`}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cinema-text/80">
              <Film className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="line-clamp-2 text-sm font-semibold text-cinema-text/90">
              {movie.title}
            </p>
            {movie.genre && (
              <p className="mt-1 text-xs text-cinema-muted">{movie.genre}</p>
            )}
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/70 via-black/30 to-transparent p-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm ${statusStyle}`}
          >
            {getStatusLabel(movie.status)}
          </span>

          {movie.isFavorite && (
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-cinema-primary backdrop-blur-sm"
              aria-label="Favorite movie"
            >
              <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </span>
          )}
        </div>

        {typeof movie.rating === 'number' && (
          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-cinema-bg/85 px-2 py-1 text-xs font-semibold text-cinema-rating backdrop-blur-sm">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{movie.rating}/10</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-cinema-text transition group-hover:text-cinema-primary">
          <Link
            to={`/movies/${movie.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {movie.title}
          </Link>
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cinema-muted">
          {movie.genre && <span className="font-medium text-cinema-text/80">{movie.genre}</span>}
          {movie.releaseYear && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {movie.releaseYear}
            </span>
          )}
          {formattedDuration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formattedDuration}
            </span>
          )}
        </div>

        {formattedWatchedDate && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Watched {formattedWatchedDate}</span>
          </p>
        )}

        {movie.director && (
          <p className="mt-2 line-clamp-1 text-xs text-cinema-muted">
            Directed by <span className="text-cinema-text/85">{movie.director}</span>
          </p>
        )}

        {(movie.review || movie.description) && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-cinema-muted">
            {movie.review || movie.description}
          </p>
        )}
      </div>
    </article>
  );
};
