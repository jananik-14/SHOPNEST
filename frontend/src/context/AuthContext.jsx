import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('shopnest_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [authReady, setAuthReady] = useState(() => !localStorage.getItem('shopnest_access_token'));
  const [activeMode, setActiveMode] = useState(() => {
    return localStorage.getItem('shopnest_mode') || 'buyer';
  });

  const switchMode = useCallback((mode) => {
    const next = mode === 'seller' ? 'seller' : 'buyer';
    localStorage.setItem('shopnest_mode', next);
    setActiveMode(next);
  }, []);

  const saveSession = useCallback((userData, tokens) => {
    if (tokens?.access) localStorage.setItem('shopnest_access_token', tokens.access);
    if (tokens?.refresh) localStorage.setItem('shopnest_refresh_token', tokens.refresh);
    if (userData) {
      localStorage.setItem('shopnest_user', JSON.stringify(userData));
      setUser(userData);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('shopnest_access_token');
    localStorage.removeItem('shopnest_refresh_token');
    localStorage.removeItem('shopnest_user');
    localStorage.removeItem('shopnest_mode');
    setUser(null);
    setActiveMode('buyer');
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('shopnest_access_token');
    if (!token) {
      setAuthReady(true);
      return null;
    }
    try {
      const res = await api.get('/auth/profile/');
      localStorage.setItem('shopnest_user', JSON.stringify(res.data));
      setUser(res.data);
      return res.data;
    } catch (err) {
      if (err?.response?.status === 401) {
        clearSession();
      }
      return null;
    } finally {
      setAuthReady(true);
    }
  }, [clearSession]);

  useEffect(() => {
    if (localStorage.getItem('shopnest_access_token')) {
      refreshProfile();
    } else {
      setAuthReady(true);
    }
  }, [refreshProfile]);

  const register = async (formData) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register/', formData);
      saveSession(res.data.user, res.data.tokens);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login/', { email, password });
      saveSession(res.data.user, res.data.tokens);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/admin-login/', { email, password });
      saveSession(res.data.user, res.data.tokens);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    const refresh = localStorage.getItem('shopnest_refresh_token');
    try {
      if (localStorage.getItem('shopnest_access_token')) {
        await api.post('/auth/logout/', { refresh });
      }
    } catch {
      // ignore logout error
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authReady,
        activeMode,
        switchMode,
        isAuthenticated: Boolean(user),
        isAdmin: Boolean(user?.is_staff || user?.is_superuser),
        register,
        login,
        adminLogin,
        logout,
        refreshProfile,
        saveSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
