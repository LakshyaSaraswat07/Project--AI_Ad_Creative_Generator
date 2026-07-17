import axios from 'axios';

// Configure standard API instance for the Express backend server
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 seconds timeout since text + image generation can take time
});

/**
 * Sends campaign parameters to the API to generate ad creatives.
 * 
 * @param {Object} payload 
 * @param {string} payload.brandName
 * @param {string} payload.description
 * @param {string} payload.targetAudience
 * @param {string} payload.platform
 * @param {string} payload.tone
 * @returns {Promise<Object>} adCreative object
 */
export const generateAdCreative = async (payload) => {
  try {
    const response = await api.post('/api/generate-ad', payload);
    if (response.data && response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to synthesize ad creative.');
  } catch (error) {
    console.error('[API Client Error] ad generation service failed:', error);
    
    // Standardize error formats for frontend layout alerts
    let errorMessage = 'Could not connect to the backend server. Please verify it is running on Port 5000.';
    if (error.response) {
      errorMessage = error.response.data?.error || `Server responded with status ${error.response.status}`;
    } else if (error.request) {
      errorMessage = 'No response was received from the server. Check your network or API endpoint status.';
    } else {
      errorMessage = error.message;
    }
    throw new Error(errorMessage);
  }
};

/**
 * Healthcheck API call to see if backend is reachable.
 */
export const checkBackendHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.warn('[API Client Warn] Healthcheck failed:', error.message);
    return { status: 'unreachable' };
  }
};

export default api;
