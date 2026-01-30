import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || "Ledger Connectivity Issue";
    return Promise.reject(message);
  }
);

export const api = {
  // Phase 1 & 2: Identity & Plots
  registerFarmer: (payload) => apiClient.post('/farmer', payload),
  getFarmers: () => apiClient.get('/farmers'),
  
  // Phase 3 & 4: Harvest & Batching
  createBatch: (payload) => apiClient.post('/harvest/batch', payload),
  getFarmerBatches: (farmerId) => apiClient.get(`/harvest/batches/${farmerId}`),
  getAllBatches: () => apiClient.get('/harvest/batches'),

  // Phase 5: Exporter Aggregation (The "Merge")
  aggregateToMaster: (payload) => apiClient.post('/export/aggregate', payload)
};