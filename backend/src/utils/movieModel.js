import crypto from 'node:crypto';
import { validateCreateMoviePayload, validateUpdateMoviePayload } from './movieValidation.js';

export const createMovieRecord = (payload) => {
  const validated = validateCreateMoviePayload(payload);

  return {
    id: crypto.randomUUID(),
    title: validated.title,
    releaseYear: validated.releaseYear,
    genre: validated.genre,
    duration: validated.duration,
    director: validated.director,
    posterUrl: validated.posterUrl,
    description: validated.description,
    status: validated.status,
    rating: validated.rating,
    review: validated.review,
    isFavorite: validated.isFavorite,
    addedDate: new Date().toISOString(),
    watchedDate: validated.watchedDate,
  };
};

export const updateMovieRecord = (existingMovie, payload) => {
  return validateUpdateMoviePayload(existingMovie, payload);
};
