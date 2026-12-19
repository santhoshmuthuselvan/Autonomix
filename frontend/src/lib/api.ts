import axios from 'axios';

const SESSION_KEY = 'autonomix_session';

export interface StoredSession {
  access_token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export function loadSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed.access_token || !parsed.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: StoredSession | null): void {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4359/api'
).replace(/\/$/, '');

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const session = loadSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(error)) {
    const apiError = (error.response?.data as { error?: string } | undefined)?.error;
    if (apiError) return apiError;
    if (!error.response) return 'Cannot reach the API server. Ensure the backend is running.';
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
