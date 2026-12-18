import { movieStorageService } from './movieStorageService.js';
import { AppError } from '../utils/AppError.js';
import { createMovieRecord, updateMovieRecord } from '../utils/movieModel.js';
import { validateMovieQueryFilters } from '../utils/movieValidation.js';

const matchesGenre = (movieGenre, filterGenre) => {
  if (!movieGenre) {
    return false;
  }
  const normalizedFilter = filterGenre.toLowerCase();
  const tokens = movieGenre
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

  return movieGenre.trim().toLowerCase() === normalizedFilter || tokens.includes(normalizedFilter);
};

export const createMovieService = (storage = movieStorageService) => {
  const getAllMovies = async (query = {}) => {
    const filters = validateMovieQueryFilters(query);
    const movies = await storage.readMovies();

    return movies.filter((movie) => {
      if (filters.title && !movie.title.toLowerCase().includes(filters.title.toLowerCase())) {
        return false;
      }
      if (filters.genre && !matchesGenre(movie.genre, filters.genre)) {
        return false;
      }
      if (filters.releaseYear !== undefined && movie.releaseYear !== filters.releaseYear) {
        return false;
      }
      if (filters.status && movie.status !== filters.status) {
        return false;
      }
      if (filters.rating !== undefined && movie.rating !== filters.rating) {
        return false;
      }
      return true;
    });
  };

  const getMovieById = async (id) => {
    const movies = await storage.readMovies();
    const movie = movies.find((item) => item.id === id);

    if (!movie) {
      throw new AppError(`Movie not found with id: ${id}`, 404);
    }

    return movie;
  };

  const createMovie = async (payload) => {
    const newMovie = createMovieRecord(payload);

    return storage.mutateMovies((currentMovies) => ({
      movies: [...currentMovies, newMovie],
      result: newMovie,
    }));
  };

  const updateMovie = async (id, payload) => {
    return storage.mutateMovies((currentMovies) => {
      const index = currentMovies.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new AppError(`Movie not found with id: ${id}`, 404);
      }

      const updatedMovie = updateMovieRecord(currentMovies[index], payload);
      const nextMovies = [...currentMovies];
      nextMovies[index] = updatedMovie;

      return {
        movies: nextMovies,
        result: updatedMovie,
      };
    });
  };

  const deleteMovie = async (id) => {
    return storage.mutateMovies((currentMovies) => {
      const index = currentMovies.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new AppError(`Movie not found with id: ${id}`, 404);
      }

      const [deletedMovie] = currentMovies.slice(index, index + 1);
      const nextMovies = [
        ...currentMovies.slice(0, index),
        ...currentMovies.slice(index + 1),
      ];

      return {
        movies: nextMovies,
        result: deletedMovie,
      };
    });
  };

  return {
    getAllMovies,
    getMovieById,
    createMovie,
    updateMovie,
    deleteMovie,
  };
};

export const movieService = createMovieService(movieStorageService);
