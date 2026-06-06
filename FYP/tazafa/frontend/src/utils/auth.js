// Authentication utilities

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('tazafa_token', token);
  } else {
    localStorage.removeItem('tazafa_token');
  }
};

export const getAuthToken = () => {
  return localStorage.getItem('tazafa_token');
};

export const setUserData = (userData) => {
  localStorage.setItem('tazafa_user', JSON.stringify(userData));
};

export const getUserData = () => {
  const data = localStorage.getItem('tazafa_user');
  return data ? JSON.parse(data) : null;
};

export const clearAuth = () => {
  localStorage.removeItem('tazafa_token');
  localStorage.removeItem('tazafa_user');
};

export const isAuthenticated = () => {
  return !!getAuthToken();
};

export const getAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
