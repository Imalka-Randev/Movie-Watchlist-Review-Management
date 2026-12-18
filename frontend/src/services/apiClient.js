import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:5001/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getApiErrorMessage = (error, fallback = 'Something went wrong while communicating with the server.') => {
  if (axios.isCancel(error)) {
    return null;
  }

  if (error?.response?.data) {
    const { message, details } = error.response.data;
    if (Array.isArray(details) && details.length > 0) {
      const detailSummary = details.map((item) => item.message).join('. ');
      return message ? `${message}: ${detailSummary}` : detailSummary;
    }
    if (message) {
      return message;
    }
  }

  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please verify that the backend server is running.';
  }

  if (error?.request && !error?.response) {
    return `Unable to reach the backend API at ${API_BASE_URL}. Please ensure the Express server is running on port 5001.`;
  }

  return error?.message || fallback;
};
