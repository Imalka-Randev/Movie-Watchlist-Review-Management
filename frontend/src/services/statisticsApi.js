import { apiClient } from './apiClient.js';

export const fetchStatistics = async ({ signal } = {}) => {
  const response = await apiClient.get('/statistics', { signal });
  return response.data;
};
