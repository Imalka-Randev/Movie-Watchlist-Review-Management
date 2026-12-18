import { useCallback, useEffect, useState } from 'react';
import { fetchStatistics } from '../services/statisticsApi.js';
import { getApiErrorMessage } from '../services/apiClient.js';

export const useStatistics = (refreshKey = 0) => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [manualTick, setManualTick] = useState(0);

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
        const response = await fetchStatistics({ signal: controller.signal });
        if (active) {
          setStatistics(response?.data ?? null);
        }
      } catch (err) {
        if (!active) return;
        const message = getApiErrorMessage(err, 'Failed to load viewing statistics.');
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
  }, [refreshKey, manualTick]);

  return { statistics, loading, error, refetch };
};
