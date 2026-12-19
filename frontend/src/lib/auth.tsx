import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { api, loadSession, saveSession, type StoredSession } from './api';
import type { ApiResponse, AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

interface AuthResponsePayload {
  user: AuthUser | null;
  access_token: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => loadSession());

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<ApiResponse<AuthResponsePayload>>('/auth/login', {
      email,
      password,
    });
    const payload = res.data.data;
    if (!payload?.access_token || !payload.user) {
      throw new Error(res.data.error || 'Sign-in did not return a valid session.');
    }
    const next: StoredSession = { access_token: payload.access_token, user: payload.user };
    saveSession(next);
    setSession(next);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.post<ApiResponse<AuthResponsePayload>>('/auth/register', {
      name,
      email,
      password,
    });
    const payload = res.data.data;
    if (payload?.access_token && payload.user) {
      const next: StoredSession = { access_token: payload.access_token, user: payload.user };
      saveSession(next);
      setSession(next);
      return null;
    }
    return res.data.message || 'Account created. Please check your email to confirm.';
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session even if server sign-out fails or token expired
    } finally {
      saveSession(null);
      setSession(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.access_token ?? null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
