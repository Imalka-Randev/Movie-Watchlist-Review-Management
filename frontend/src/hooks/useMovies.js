import { useCallback, useEffect, useState } from 'react';
import { fetchMovies } from '../services/movieApi.js';
import { getApiErrorMessage } from '../services/apiClient.js';

export const useMovies = (filters = {}, refreshKey = 0) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [manualTick, setManualTick] = useState(0);

  const filterKey = JSON.stringify(filters);

  const refetch = useCallback(() => {
    setManualTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const parsedFilters = JSON.parse(filterKey);
        const response = await fetchMovies(parsedFilters, { signal: controller.signal });
        if (active) {
          setMovies(Array.isArray(response?.data) ? response.data : []);
        }
      } catch (err) {
        if (!active) return;
        const message = getApiErrorMessage(err, 'Failed to load movies.');
        if (message) {
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [filterKey, refreshKey, manualTick]);

  return { movies, loading, error, refetch };
};
