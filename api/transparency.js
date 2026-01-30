import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

export const transparencyApi = {
  // Fetches the full provenance trail from HLF
  getBatchStory: (batchId) => apiClient.get(`/public/trace/${batchId}`).then(res => res.data),
};