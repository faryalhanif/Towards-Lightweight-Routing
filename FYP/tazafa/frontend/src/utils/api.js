// API utility functions
import axios from 'axios';
import { getAuthToken, clearAuth } from './auth';
import API_ENDPOINTS from '../config/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 300000, // 5 minutes — models can be slow
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      clearAuth();
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

export default api;

// API functions
export const authAPI = {
  login: (username, password) => 
    api.post(API_ENDPOINTS.LOGIN, { username, password }),
  
  signup: (username, email, password) => 
    api.post(API_ENDPOINTS.SIGNUP, { username, email, password }),
};

export const queryAPI = {
  sendQuery: (text, userId = null, excludeModels = null) => 
    api.post(API_ENDPOINTS.QUERY, { 
      text, 
      user_id: userId, 
      exclude_model: Array.isArray(excludeModels) ? excludeModels[0] : excludeModels,
      exclude_models: Array.isArray(excludeModels) ? excludeModels : (excludeModels ? [excludeModels] : []),
    }),
  
  sendFeedback: (queryId, modelId, rating, comment = null) => 
    api.post(API_ENDPOINTS.FEEDBACK, { query_id: queryId, model_id: modelId, rating, comment }),
};

export const healthAPI = {
  check: () => api.get(API_ENDPOINTS.HEALTH),
};

export const chatAPI = {
  createSession: (userId = null, title = null) =>
    api.post(API_ENDPOINTS.CHAT_SESSIONS, { user_id: userId, title }),

  getSessions: (userId) =>
    api.get(`${API_ENDPOINTS.CHAT_SESSIONS}/${userId}`),

  getMessages: (sessionId) =>
    api.get(API_ENDPOINTS.CHAT_MESSAGES(sessionId)),

  saveMessage: (payload) =>
    api.post(API_ENDPOINTS.CHAT_SAVE_MESSAGE, payload),

  sendFeedback: (messageId, feedback) =>
    api.post(API_ENDPOINTS.CHAT_FEEDBACK, { message_id: messageId, feedback }),
};

export const modelsAPI = {
  list: () => api.get(API_ENDPOINTS.MODELS),
};
