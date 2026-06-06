// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'TAZAFA';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: `/auth/login`,
  SIGNUP: `/auth/signup`,

  // Query
  QUERY: `/api/query`,
  FEEDBACK: `/api/feedback`,

  // Chat history
  CHAT_SESSIONS: `/api/chat/sessions`,
  CHAT_MESSAGES: (sessionId) => `/api/chat/messages/${sessionId}`,
  CHAT_SAVE_MESSAGE: `/api/chat/messages`,
  CHAT_FEEDBACK: `/api/chat/feedback`,

  // Models
  MODELS: `/api/models/`,

  // Health
  HEALTH: `/health`,
};

export default API_ENDPOINTS;
