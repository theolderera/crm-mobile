import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { AuthUser } from '@/types';
import { authApi } from '@/api';
import { storage } from '@/lib/storage';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (token: string, user: AuthUser) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (token: string, newUser: AuthUser) => {
    await storage.setToken(token);
    setUser(newUser);
  }, []);

  const logout = useCallback(async () => {
    await storage.removeToken();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const me = await authApi.me();
      setUser(me);
    } catch {
      await logout();
    }
  }, [logout]);

  useEffect(() => {
    storage.getToken().then(async (token) => {
      if (!token) { setLoading(false); return; }
      try {
        const me = await authApi.me();
        setUser(me);
      } catch {
        await storage.removeToken();
      } finally {
        setLoading(false);
      }
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
