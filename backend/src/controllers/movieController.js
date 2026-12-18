import { movieService } from '../services/movieService.js';

export const getAllMovies = async (req, res) => {
  const movies = await movieService.getAllMovies(req.query);
  res.status(200).json({
    status: 'ok',
    count: movies.length,
    data: movies,
  });
};

export const getMovieById = async (req, res) => {
  const movie = await movieService.getMovieById(req.params.id);
  res.status(200).json({
    status: 'ok',
    data: movie,
  });
};

export const createMovie = async (req, res) => {
  const movie = await movieService.createMovie(req.body);
  res.status(201).json({
    status: 'ok',
    message: 'Movie created successfully',
    data: movie,
  });
};

export const updateMovie = async (req, res) => {
  const movie = await movieService.updateMovie(req.params.id, req.body);
  res.status(200).json({
    status: 'ok',
    message: 'Movie updated successfully',
    data: movie,
  });
};

export const deleteMovie = async (req, res) => {
  const deletedMovie = await movieService.deleteMovie(req.params.id);
  res.status(200).json({
    status: 'ok',
    message: 'Movie deleted successfully',
    data: deletedMovie,
  });
};
