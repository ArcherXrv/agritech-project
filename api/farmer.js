import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
});

export const farmerApi = {
  // Finalizes the entire journey in one atomic transaction
  mintBatch: async (payload) => {
    try {
      const response = await apiClient.post('/mint-batch', payload);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Ledger Communication Error";
    }
  }
};