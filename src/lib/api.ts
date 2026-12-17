import { authClient } from '@/lib/auth-client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface ApiPayload<T> {
  success?: boolean;
  data?: T;
  message?: string;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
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

async function requestApi<T>(path: string, init: RequestInit): Promise<ApiPayload<T>> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const payload = (await response.json().catch(() => null)) as ApiPayload<T> | null;

  if (!response.ok) {
    throw new ApiRequestError(
      response.status,
      payload?.message ?? 'Request failed. Please try again.',
    );
  }

  if (payload?.success === false) {
    throw new ApiRequestError(500, payload.message ?? 'The API request was unsuccessful.');
  }

  return payload ?? {};
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const payload = await requestApi<T>(path, init);
  return payload.data !== undefined ? payload.data : (payload as T);
}

export async function apiFetchEnvelope<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiEnvelope<T>> {
  const payload = await requestApi<T>(path, init);
  if (payload.data === undefined) {
    throw new ApiRequestError(500, 'The API response was incomplete. Please try again.');
  }

  return {
    success: true,
    data: payload.data,
    total: payload.total,
    page: payload.page,
    limit: payload.limit,
    totalPages: payload.totalPages,
  };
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
