import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health check endpoint
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('API Health Check failed:', error);
    throw error;
  }
};

// Traditional Mobile Money Prediction
export const predictTransaction = async (data) => {
  try {
    const response = await api.post('/predict', data);
    return response.data;
  } catch (error) {
    console.error('Traditional prediction error:', error);
    throw error;
  }
};

// Blockchain Wallet Address Auditing (POST /api/scan/address)
export const scanAddress = async (chain, address) => {
  try {
    const response = await api.post('/api/scan/address', { chain, address });
    return response.data;
  } catch (error) {
    console.error('Blockchain scan error:', error);
    throw error;
  }
};

// Fetch blockchain audit history (GET /api/scan/history)
export const getScanHistory = async () => {
  try {
    const response = await api.get('/api/scan/history');
    return response.data;
  } catch (error) {
    console.error('Fetch scan history error:', error);
    throw error;
  }
};

// Fetch blockchain audit stats (GET /api/scan/stats)
export const getScanStats = async () => {
  try {
    const response = await api.get('/api/scan/stats');
    return response.data;
  } catch (error) {
    console.error('Fetch scan stats error:', error);
    throw error;
  }
};

export default api;
