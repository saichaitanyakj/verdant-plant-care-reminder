import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('plant-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('plant-token')) {
      localStorage.removeItem('plant-token');
      window.dispatchEvent(new Event('plant-session-expired'));
    }
    return Promise.reject(error);
  }
);

export const messageFrom = (error) =>
  error.response?.data?.message || 'Something went wrong. Please try again.';

export default api;