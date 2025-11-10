import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';  // Your existing Axios instance

const AuthContext = createContext<any>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync('authToken');
      if (storedToken) {
        setToken(storedToken);
        api.defaults.headers.Authorization = `Bearer ${storedToken}`;
        const userRes = await api.get('/user');
        setUser(userRes.data);
      }
    } catch (error) {
      console.error('Failed to load auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/login', { email, password });
      const { token: newToken, user: userData } = res.data;
      await SecureStore.setItemAsync('authToken', newToken);
      setToken(newToken);
      setUser(userData);
      api.defaults.headers.Authorization = `Bearer ${newToken}`;
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: 'Invalid credentials' };
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const res = await api.post('/register', { name, email, password, password_confirmation: password });
      
      const { token: newToken, user: userData } = res.data;
      await SecureStore.setItemAsync('authToken', newToken);
      setToken(newToken);
      setUser(userData);
      api.defaults.headers.Authorization = `Bearer ${newToken}`;
      return { success: true, user: userData };
    } catch (error) {
      console.error('Register failed:', error);
      return { success: false, error: 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    }
    await SecureStore.deleteItemAsync('authToken');
    setToken(null);
    setUser(null);
    delete api.defaults.headers.Authorization;
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};