import { authClient } from '@/lib/auth-client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface ApiErrorPayload {
  message?: string;
}

export class ApiRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

async function getAuthToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.$fetch<{ token: string }>('/token');
    if (error || !data?.token) {
      return null;
    }
    return data.token;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const payload = (await response.json().catch(() => null)) as
    | ({ success?: boolean; data?: T } & ApiErrorPayload)
    | null;

  if (!response.ok) {
    throw new ApiRequestError(
      response.status,
      payload?.message ?? 'Request failed. Please try again.',
    );
  }

  return (payload?.data ?? payload) as T;
}

export async function authApiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
  if (!token) {
    throw new ApiRequestError(401, 'Your session has expired. Please log in again.');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);

  return apiFetch<T>(path, {
    ...init,
    headers,
  });
}
