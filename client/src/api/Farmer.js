import axios from 'axios';

// Ensure this matches your Node server URL
const API_URL = 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const farmerApi = {
  // Registers the Farmer (Screen 1 & 2)
  registerFarmer: async (data) => {
    const response = await apiClient.post('/farmer', data);
    return response.data;
  },

  // Registers the Land/Plot (Screen 3)
  registerPlot: async (data) => {
    const response = await apiClient.post('/plot', data);
    return response.data;
  },

  // Mints the Harvest Batch (Screen 4 & 5)
  mintBatch: async (data) => {
    const response = await apiClient.post('/mint-batch', data);
    return response.data;
  }
};