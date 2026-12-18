import { apiClient } from './apiClient.js';

const buildQueryParams = (filters = {}) => {
  const params = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params[key] = String(value).trim();
    }
  }
  return params;
};

export const fetchMovies = async (filters = {}, { signal } = {}) => {
  const response = await apiClient.get('/movies', {
    params: buildQueryParams(filters),
    signal,
  });
  return response.data;
};

export const fetchMovieById = async (id, { signal } = {}) => {
  const response = await apiClient.get(`/movies/${encodeURIComponent(id)}`, { signal });
  return response.data;
};

export const createMovie = async (payload) => {
  const response = await apiClient.post('/movies', payload);
  return response.data;
};

export const updateMovie = async (id, payload) => {
  const response = await apiClient.put(`/movies/${encodeURIComponent(id)}`, payload);
  return response.data;
};

export const deleteMovie = async (id) => {
  const response = await apiClient.delete(`/movies/${encodeURIComponent(id)}`);
  return response.data;
};
