import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://fastmate.kingsisrael.com/api';  // Your Laravel API URL

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor to add token to requests
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor for 401 errors (auto-logout)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('authToken');
      // Redirect to login (use navigation here)
    }
    return Promise.reject(error);
  }
);

export { api };
export const storeReminder = async (reminder: any) => {
  const res = await api.post('/reminders', reminder);
  return res.data.data;
};

export const getReminders = async () => {
  const res = await api.get('/reminders');
  return res.data.data;
};