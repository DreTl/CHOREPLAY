import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, userAPI, getApiError, unwrap } from '../services/api';
import { mapUser, toRegisterPayload, toProfilePayload } from '../utils/apiMappers';

const AuthContext = createContext(null);

const persistSession = (user, accessToken, refreshToken) => {
  localStorage.setItem('choreplay_user', JSON.stringify(user));
  localStorage.setItem('choreplay_token', accessToken);
  if (refreshToken) localStorage.setItem('choreplay_refresh_token', refreshToken);
};

const clearSession = () => {
  localStorage.removeItem('choreplay_user');
  localStorage.removeItem('choreplay_token');
  localStorage.removeItem('choreplay_refresh_token');
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('choreplay_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState(null);

  const applyAuthResponse = useCallback((data) => {
    const mapped = mapUser(data.user);
    persistSession(mapped, data.access_token, data.refresh_token);
    setUser(mapped);
    return mapped;
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem('choreplay_token');
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const res = await authAPI.me();
        const data = unwrap(res);
        const mapped = mapUser(data.user);
        setUser(mapped);
        localStorage.setItem('choreplay_user', JSON.stringify(mapped));
      } catch {
        clearSession();
        setUser(null);
      } finally {
        setInitializing(false);
      }
    };
    bootstrap();
  }, []);

  const login = async ({ email, password, rememberMe }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authAPI.login({ email, password });
      const data = unwrap(res);
      const mapped = applyAuthResponse(data);
      if (!rememberMe) {
        // still persist for session; rememberMe could skip localStorage in future
      }
      return mapped;
    } catch (err) {
      const msg = getApiError(err);
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      const res = await authAPI.register(toRegisterPayload(formData));
      const data = unwrap(res);
      return applyAuthResponse(data);
    } catch (err) {
      const msg = getApiError(err);
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // clear local session even if API call fails
    }
    clearSession();
    setUser(null);
  };

  const updateUser = async (updates) => {
    try {
      const payload = toProfilePayload({ ...user, ...updates, fullName: updates.fullName ?? user?.fullName, phone: updates.phone ?? user?.phone });
      const res = await userAPI.updateProfile(payload);
      const data = unwrap(res);
      const mapped = mapUser(data.user);
      setUser(mapped);
      localStorage.setItem('choreplay_user', JSON.stringify(mapped));
      return mapped;
    } catch (err) {
      setUser((prev) => {
        const updated = { ...prev, ...updates };
        localStorage.setItem('choreplay_user', JSON.stringify(updated));
        return updated;
      });
      throw new Error(getApiError(err));
    }
  };

  const refreshProfile = async () => {
    const res = await authAPI.me();
    const mapped = mapUser(unwrap(res).user);
    setUser(mapped);
    localStorage.setItem('choreplay_user', JSON.stringify(mapped));
    return mapped;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        initializing,
        error,
        login,
        register,
        logout,
        updateUser,
        refreshProfile,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
