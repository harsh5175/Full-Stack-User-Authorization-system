import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authService,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));
  const [authNotice, setAuthNotice] = useState(null);

  const clearSession = useCallback((notice = null) => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setAuthNotice(notice);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      clearSession(message);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearSession]);

  useEffect(() => {
    let isMounted = true;

    const verifyExistingSession = async () => {
      const existingToken = getStoredToken();
      if (!existingToken) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const data = await authService.getProfile({ skipAuthHandler: true });
        if (isMounted) {
          setToken(existingToken);
          setUser(data.user);
        }
      } catch (error) {
        if (isMounted) {
          if (error.status === 401) {
            clearSession(error.message || 'Your session has expired. Please log in again.');
          } else {
            // If server is temporarily unreachable, keep user out of protected state
            // while avoiding a confusing "expired" claim.
            clearSession(null);
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    verifyExistingSession();

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authService.login({ email, password });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthNotice(null);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession(null);
  }, [clearSession]);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const data = await authService.getProfile();
    setUser(data.user);
    return data.user;
  }, []);

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    isLoading,
    authNotice,
    login,
    logout,
    clearAuthNotice,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
