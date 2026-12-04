import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UserPreferences, UserProfile } from '../types/index';
import { apiRequest, setAuthToken } from '../lib/api';

interface AuthContextValue {
  user: UserProfile | null;
  preferences: UserPreferences | null;
  aiConfigured: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  signup: (fullName: string, email: string, password: string) => Promise<UserProfile>;
  loginDemo: () => Promise<UserProfile>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await apiRequest<{
          authenticated: boolean;
          user: UserProfile | null;
          preferences: UserPreferences | null;
          aiConfigured: boolean;
        }>('/api/auth/session');
        if (!active) return;
        setAiConfigured(session.aiConfigured);
        if (session.authenticated && session.user) {
          setUser(session.user);
          setPreferences(session.preferences);
        }
      } catch {
        // ignore transient offline probe
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{
        user: UserProfile;
        preferences: UserPreferences | null;
        aiConfigured: boolean;
      }>('/api/auth/me');
      setUser(data.user);
      setPreferences(data.preferences);
      setAiConfigured(data.aiConfigured);
    } catch {
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAuthToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signup = useCallback(async (fullName: string, email: string, password: string) => {
    const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/signup', {
      method: 'POST',
      body: { fullName, email, password },
    });
    setAuthToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const loginDemo = useCallback(async () => {
    const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/demo', {
      method: 'POST',
    });
    setAuthToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
    setPreferences(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        aiConfigured,
        loading,
        login,
        signup,
        loginDemo,
        logout,
        refreshUser,
        setUser,
        setPreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
