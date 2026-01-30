import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || "Network Connectivity Issue";
    return Promise.reject(message);
  }
);

export const farmerApi = {
  register: (payload) => apiClient.post('/farmer', payload),
  getDirectory: () => apiClient.get('/farmers'),
};