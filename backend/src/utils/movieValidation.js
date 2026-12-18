import { AppError } from './AppError.js';

export const VALID_STATUSES = Object.freeze(['PLANNED', 'WATCHING', 'WATCHED']);

const MIN_RELEASE_YEAR = 1888;
const MAX_DURATION_MINUTES = 1440;
const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isBlank = (value) => value === undefined || value === null || value === '';

const parseCalendarDate = (value) => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (ISO_DATE_ONLY_REGEX.test(trimmed)) {
    const [year, month, day] = trimmed.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }
    return trimmed;
  }

  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  return new Date(timestamp).toISOString().slice(0, 10);
};

export const getTodayIsoDate = () => new Date().toISOString().slice(0, 10);

const validateOptionalString = (value, field, errors, { maxLength = 500 } = {}) => {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    errors.push({ field, message: `${field} must be a string` });
    return '';
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    errors.push({
      field,
      message: `${field} must be at most ${maxLength} characters`,
    });
  }
  return trimmed;
};

const validatePosterUrl = (value, errors) => {
  const url = validateOptionalString(value, 'posterUrl', errors, { maxLength: 2048 });
  if (!url) {
    return '';
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      errors.push({
        field: 'posterUrl',
        message: 'posterUrl must use http or https protocol',
      });
    }
  } catch {
    errors.push({
      field: 'posterUrl',
      message: 'posterUrl must be a valid URL',
    });
  }
  return url;
};

const validateReleaseYear = (value, errors) => {
  if (isBlank(value)) {
    return null;
  }
  const maxYear = new Date().getFullYear() + 5;
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    errors.push({
      field: 'releaseYear',
      message: `releaseYear must be an integer between ${MIN_RELEASE_YEAR} and ${maxYear}`,
    });
    return null;
  }
  if (value < MIN_RELEASE_YEAR || value > maxYear) {
    errors.push({
      field: 'releaseYear',
      message: `releaseYear must be between ${MIN_RELEASE_YEAR} and ${maxYear}`,
    });
    return null;
  }
  return value;
};

const validateDuration = (value, errors) => {
  if (isBlank(value)) {
    return null;
  }
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value <= 0 ||
    value > MAX_DURATION_MINUTES
  ) {
    errors.push({
      field: 'duration',
      message: `duration must be a positive integer up to ${MAX_DURATION_MINUTES} minutes`,
    });
    return null;
  }
  return value;
};

const validateStatus = (value, errors, fallback = 'PLANNED') => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  if (typeof value !== 'string' || !VALID_STATUSES.includes(value)) {
    errors.push({
      field: 'status',
      message: `status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
    return fallback;
  }
  return value;
};

const validateRating = (value, errors) => {
  if (isBlank(value)) {
    return null;
  }
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 10
  ) {
    errors.push({
      field: 'rating',
      message: 'rating must be an integer between 1 and 10',
    });
    return null;
  }
  return value;
};

const validateIsFavorite = (value, errors, fallback = false) => {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value !== 'boolean') {
    errors.push({
      field: 'isFavorite',
      message: 'isFavorite must be a boolean',
    });
    return fallback;
  }
  return value;
};

const validateDateField = (value, field, errors) => {
  if (isBlank(value)) {
    return null;
  }
  const normalized = parseCalendarDate(value);
  if (!normalized) {
    errors.push({
      field,
      message: `${field} must be a valid ISO date (YYYY-MM-DD)`,
    });
    return null;
  }
  return normalized;
};

const assertPlainObject = (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError('Request body must be a JSON object', 400);
  }
};

export const validateCreateMoviePayload = (payload) => {
  assertPlainObject(payload);
  const errors = [];

  let title = '';
  if (typeof payload.title !== 'string' || !payload.title.trim()) {
    errors.push({
      field: 'title',
      message: 'title is required and must be a non-empty string',
    });
  } else {
    title = payload.title.trim();
    if (title.length > 200) {
      errors.push({
        field: 'title',
        message: 'title must be at most 200 characters',
      });
    }
  }

  const releaseYear = validateReleaseYear(payload.releaseYear, errors);
  const genre = validateOptionalString(payload.genre, 'genre', errors, { maxLength: 100 });
  const duration = validateDuration(payload.duration, errors);
  const director = validateOptionalString(payload.director, 'director', errors, { maxLength: 150 });
  const posterUrl = validatePosterUrl(payload.posterUrl, errors);
  const description = validateOptionalString(payload.description, 'description', errors, {
    maxLength: 2000,
  });
  const status = validateStatus(payload.status, errors, 'PLANNED');
  const rating = validateRating(payload.rating, errors);
  const review = validateOptionalString(payload.review, 'review', errors, { maxLength: 5000 });
  const isFavorite = validateIsFavorite(payload.isFavorite, errors, false);
  let watchedDate = validateDateField(payload.watchedDate, 'watchedDate', errors);

  if (status === 'WATCHED' && !watchedDate) {
    watchedDate = getTodayIsoDate();
  } else if (status !== 'WATCHED' && payload.watchedDate === undefined) {
    watchedDate = null;
  }

  if (errors.length > 0) {
    throw new AppError('Movie validation failed', 400, errors);
  }

  return {
    title,
    releaseYear,
    genre,
    duration,
    director,
    posterUrl,
    description,
    status,
    rating,
    review,
    isFavorite,
    watchedDate,
  };
};

export const validateUpdateMoviePayload = (existingMovie, payload) => {
  assertPlainObject(payload);
  const errors = [];

  const hasField = (field) => Object.prototype.hasOwnProperty.call(payload, field);

  let title = existingMovie.title;
  if (hasField('title')) {
    if (typeof payload.title !== 'string' || !payload.title.trim()) {
      errors.push({
        field: 'title',
        message: 'title is required and must be a non-empty string',
      });
    } else {
      title = payload.title.trim();
      if (title.length > 200) {
        errors.push({
          field: 'title',
          message: 'title must be at most 200 characters',
        });
      }
    }
  }

  const releaseYear = hasField('releaseYear')
    ? validateReleaseYear(payload.releaseYear, errors)
    : existingMovie.releaseYear;

  const genre = hasField('genre')
    ? validateOptionalString(payload.genre, 'genre', errors, { maxLength: 100 })
    : existingMovie.genre;

  const duration = hasField('duration')
    ? validateDuration(payload.duration, errors)
    : existingMovie.duration;

  const director = hasField('director')
    ? validateOptionalString(payload.director, 'director', errors, { maxLength: 150 })
    : existingMovie.director;

  const posterUrl = hasField('posterUrl')
    ? validatePosterUrl(payload.posterUrl, errors)
    : existingMovie.posterUrl;

  const description = hasField('description')
    ? validateOptionalString(payload.description, 'description', errors, { maxLength: 2000 })
    : existingMovie.description;

  let status = existingMovie.status;
  if (hasField('status')) {
    if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      errors.push({
        field: 'status',
        message: `status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    } else {
      status = payload.status;
    }
  }

  const rating = hasField('rating')
    ? validateRating(payload.rating, errors)
    : existingMovie.rating;

  const review = hasField('review')
    ? validateOptionalString(payload.review, 'review', errors, { maxLength: 5000 })
    : existingMovie.review;

  const isFavorite = hasField('isFavorite')
    ? validateIsFavorite(payload.isFavorite, errors, existingMovie.isFavorite)
    : existingMovie.isFavorite;

  const watchedDateProvided = hasField('watchedDate');
  const validatedWatchedDate = watchedDateProvided
    ? validateDateField(payload.watchedDate, 'watchedDate', errors)
    : existingMovie.watchedDate;

  let watchedDate = validatedWatchedDate;
  const statusChanged = status !== existingMovie.status;

  if (status === 'WATCHED') {
    if (!watchedDateProvided && !watchedDate) {
      watchedDate = getTodayIsoDate();
    }
  } else if (statusChanged && !watchedDateProvided) {
    watchedDate = null;
  }

  if (errors.length > 0) {
    throw new AppError('Movie validation failed', 400, errors);
  }

  return {
    id: existingMovie.id,
    title,
    releaseYear,
    genre,
    duration,
    director,
    posterUrl,
    description,
    status,
    rating,
    review,
    isFavorite,
    addedDate: existingMovie.addedDate,
    watchedDate,
  };
};

export const validateMovieQueryFilters = (query = {}) => {
  const errors = [];
  const filters = {};

  if (query.title !== undefined && query.title !== '') {
    if (typeof query.title !== 'string') {
      errors.push({ field: 'title', message: 'title filter must be a string' });
    } else {
      const trimmed = query.title.trim();
      if (trimmed) {
        filters.title = trimmed;
      }
    }
  }

  if (query.genre !== undefined && query.genre !== '') {
    if (typeof query.genre !== 'string') {
      errors.push({ field: 'genre', message: 'genre filter must be a string' });
    } else {
      const trimmed = query.genre.trim();
      if (trimmed) {
        filters.genre = trimmed;
      }
    }
  }

  if (query.releaseYear !== undefined && query.releaseYear !== '') {
    const parsedYear = Number(query.releaseYear);
    const maxYear = new Date().getFullYear() + 5;
    if (!Number.isInteger(parsedYear) || parsedYear < MIN_RELEASE_YEAR || parsedYear > maxYear) {
      errors.push({
        field: 'releaseYear',
        message: `releaseYear filter must be an integer between ${MIN_RELEASE_YEAR} and ${maxYear}`,
      });
    } else {
      filters.releaseYear = parsedYear;
    }
  }

  if (query.status !== undefined && query.status !== '') {
    if (typeof query.status !== 'string' || !VALID_STATUSES.includes(query.status)) {
      errors.push({
        field: 'status',
        message: `status filter must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    } else {
      filters.status = query.status;
    }
  }

  if (query.rating !== undefined && query.rating !== '') {
    const parsedRating = Number(query.rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 10) {
      errors.push({
        field: 'rating',
        message: 'rating filter must be an integer between 1 and 10',
      });
    } else {
      filters.rating = parsedRating;
    }
  }

  if (errors.length > 0) {
    throw new AppError('Invalid query parameters', 400, errors);
  }

  return filters;
};
