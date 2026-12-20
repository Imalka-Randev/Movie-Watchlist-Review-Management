export const MOVIE_STATUSES = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'WATCHING', label: 'Watching' },
  { value: 'WATCHED', label: 'Watched' },
];

export const RATING_OPTIONS = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

export const COMMON_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
];

export const STATUS_BADGE_STYLES = {
  PLANNED: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  WATCHING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  WATCHED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export const getStatusLabel = (status) => {
  const found = MOVIE_STATUSES.find((item) => item.value === status);
  return found ? found.label : status;
};

export const formatDuration = (minutes) => {
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
};

export const formatDisplayDate = (dateValue) => {
  if (!dateValue) return null;
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    const [year, month, day] = dateValue.split('-').map(Number);
    const localDate = new Date(year, month - 1, day);
    return localDate.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return dateValue;
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
