import { movieStorageService } from './movieStorageService.js';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const formatMonthLabel = (yearMonth) => {
  const [year, monthStr] = yearMonth.split('-');
  const monthIndex = Number.parseInt(monthStr, 10) - 1;
  const monthName = MONTH_NAMES[monthIndex];
  return monthName ? `${monthName} ${year}` : yearMonth;
};

const extractGenres = (genreString) => {
  if (typeof genreString !== 'string' || !genreString.trim()) {
    return ['Uncategorized'];
  }

  const seen = new Set();
  const genres = [];

  for (const part of genreString.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      genres.push(trimmed);
    }
  }

  return genres.length > 0 ? genres : ['Uncategorized'];
};

export const createStatisticsService = (storage = movieStorageService) => {
  const getStatistics = async () => {
    const movies = await storage.readMovies();

    let watchedMovies = 0;
    let plannedMovies = 0;
    let watchingMovies = 0;
    let favoriteMovies = 0;
    let ratedMovies = 0;
    let ratingSum = 0;
    let totalWatchTimeMinutes = 0;

    const genreMap = new Map();
    const activityMap = new Map();

    for (const movie of movies) {
      if (movie.status === 'WATCHED') {
        watchedMovies += 1;

        if (typeof movie.duration === 'number' && Number.isFinite(movie.duration) && movie.duration > 0) {
          totalWatchTimeMinutes += movie.duration;
        }

        if (typeof movie.watchedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(movie.watchedDate)) {
          const yearMonth = movie.watchedDate.slice(0, 7);
          activityMap.set(yearMonth, (activityMap.get(yearMonth) || 0) + 1);
        }
      } else if (movie.status === 'PLANNED') {
        plannedMovies += 1;
      } else if (movie.status === 'WATCHING') {
        watchingMovies += 1;
      }

      if (movie.isFavorite === true) {
        favoriteMovies += 1;
      }

      if (typeof movie.rating === 'number' && Number.isFinite(movie.rating)) {
        ratedMovies += 1;
        ratingSum += movie.rating;
      }

      for (const genreLabel of extractGenres(movie.genre)) {
        const key = genreLabel.toLowerCase();
        const existing = genreMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          genreMap.set(key, { genre: genreLabel, count: 1 });
        }
      }
    }

    const genreDistribution = Array.from(genreMap.values()).sort(
      (a, b) => b.count - a.count || a.genre.localeCompare(b.genre)
    );

    const viewingActivity = Array.from(activityMap.entries())
      .sort(([monthA], [monthB]) => monthA.localeCompare(monthB))
      .map(([month, count]) => ({
        month,
        label: formatMonthLabel(month),
        count,
      }));

    const hours = Math.floor(totalWatchTimeMinutes / 60);
    const minutes = totalWatchTimeMinutes % 60;

    return {
      totalMovies: movies.length,
      watchedMovies,
      plannedMovies,
      watchingMovies,
      watchlistMovies: plannedMovies + watchingMovies,
      favoriteMovies,
      ratedMovies,
      averageRating: ratedMovies > 0 ? Number((ratingSum / ratedMovies).toFixed(1)) : 0,
      genreDistribution,
      viewingActivity,
      totalWatchTime: {
        totalMinutes: totalWatchTimeMinutes,
        hours,
        minutes,
        formatted: `${hours}h ${minutes}m`,
      },
    };
  };

  return {
    getStatistics,
  };
};

export const statisticsService = createStatisticsService(movieStorageService);
