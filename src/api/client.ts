import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { z } from 'zod';

const DEFAULT_API_PORT = 4001;

export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  const hostUri = Constants?.expoConfig?.hostUri;
  const devMachineIp = hostUri ? hostUri.split(':')[0] : null;

  if (envUrl) {
    if (devMachineIp && envUrl.includes('localhost')) {
      return envUrl.replace('localhost', devMachineIp);
    }
    return envUrl;
  }

  if (devMachineIp) {
    return `http://${devMachineIp}:${DEFAULT_API_PORT}/api/v1`;
  }

  return `http://localhost:${DEFAULT_API_PORT}/api/v1`;
}

export function getWsBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_WS_URL;
  const hostUri = Constants?.expoConfig?.hostUri;
  const devMachineIp = hostUri ? hostUri.split(':')[0] : null;

  if (envUrl) {
    if (devMachineIp && envUrl.includes('localhost')) {
      return envUrl.replace('localhost', devMachineIp);
    }
    return envUrl;
  }

  if (devMachineIp) {
    return `ws://${devMachineIp}:${DEFAULT_API_PORT}`;
  }

  return `ws://localhost:${DEFAULT_API_PORT}`;
}

const ACCESS_TOKEN_KEY = 'kadr_access_token';
const REFRESH_TOKEN_KEY = 'kadr_refresh_token';

// Safe wrapper for SecureStore (falls back in memory if unavailable)
let memoryTokens: { access?: string; refresh?: string } = {};

export async function getAccessToken(): Promise<string | null> {
  try {
    const val = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    return val || memoryTokens.access || null;
  } catch {
    return memoryTokens.access || null;
  }
}

export async function getRefreshToken(): Promise<string | null> {
  try {
    const val = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    return val || memoryTokens.refresh || null;
  } catch {
    return memoryTokens.refresh || null;
  }
}

export async function setTokens(accessToken: string, refreshToken: string): Promise<void> {
  memoryTokens = { access: accessToken, refresh: refreshToken };
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    // Graceful fallback to memory storage
  }
}

export async function clearTokens(): Promise<void> {
  memoryTokens = {};
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore error
  }
}

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Single in-flight refresh promise to prevent refresh stampedes
let refreshPromise: Promise<string | null> | null = null;

async function executeRefreshToken(): Promise<string | null> {
  const currentRefresh = await getRefreshToken();
  if (!currentRefresh) return null;

  try {
    const apiUrl = getApiBaseUrl();
    const res = await fetch(`${apiUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: currentRefresh }),
    });

    if (!res.ok) {
      await clearTokens();
      return null;
    }

    const data = await res.json();
    if (data.accessToken && data.refreshToken) {
      await setTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  requiresAuth?: boolean;
}

export async function apiClient<T>(
  endpoint: string,
  schema?: z.ZodSchema<T>,
  options: RequestOptions = {}
): Promise<T> {
  const {
    timeoutMs = 15000,
    retries = 2,
    headers: customHeaders = {},
    ...fetchOpts
  } = options;

  const baseUrl = getApiBaseUrl();
  const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  let attempt = 0;
  let lastError: any = null;

  while (attempt <= retries) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers = new Headers(customHeaders);
      if (
        !headers.has('Content-Type') &&
        fetchOpts.body !== undefined &&
        !(fetchOpts.body instanceof FormData)
      ) {
        headers.set('Content-Type', 'application/json');
      }

      const token = await getAccessToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      const response = await fetch(url, {
        ...fetchOpts,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timer);

      // Handle 401 Unauthorized with single in-flight refresh queue
      if (response.status === 401 && !url.includes('/auth/refresh') && !url.includes('/auth/phone')) {
        if (!refreshPromise) {
          refreshPromise = executeRefreshToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;
        if (newAccessToken) {
          // Retry the request with the new token
          headers.set('Authorization', `Bearer ${newAccessToken}`);
          const retryRes = await fetch(url, {
            ...fetchOpts,
            headers,
          });

          if (!retryRes.ok) {
            const errJson = await retryRes.json().catch(() => ({}));
            throw new ApiError(
              errJson.error?.code || 'HTTP_ERROR',
              errJson.error?.message || `Request failed with status ${retryRes.status}`,
              retryRes.status
            );
          }

          const retryContentType = retryRes.headers.get('content-type') || '';
          const rawData = retryContentType.includes('application/json')
            ? await retryRes.json()
            : await retryRes.text();
          if (schema) {
            return schema.parse(rawData);
          }
          return rawData as T;
        } else {
          throw new ApiError('UNAUTHORIZED', 'Tizimga kirish talab qilinadi', 401);
        }
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new ApiError(
          errJson.error?.code || 'HTTP_ERROR',
          errJson.error?.message || `Request failed with status ${response.status}`,
          response.status
        );
      }

      const contentType = response.headers.get('content-type') || '';
      const rawData = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      if (schema) {
        return schema.parse(rawData);
      }
      return rawData as T;
    } catch (err: any) {
      clearTimeout(timer);
      lastError = err;

      // Don't retry client errors (4xx) except timeouts
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
        throw err;
      }

      attempt++;
      if (attempt <= retries) {
        // Exponential backoff: 300ms, 600ms...
        const delay = Math.pow(2, attempt) * 150;
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }

  throw lastError;
}

export const client = {
  get: <T = unknown>(endpoint: string, schema?: z.ZodSchema<T>, options?: RequestOptions) =>
    apiClient<T>(endpoint, schema, { ...options, method: 'GET' }),
  post: <T = unknown>(endpoint: string, body?: unknown, schema?: z.ZodSchema<T>, options?: RequestOptions) =>
    apiClient<T>(endpoint, schema, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),
  put: <T = unknown>(endpoint: string, body?: unknown, schema?: z.ZodSchema<T>, options?: RequestOptions) =>
    apiClient<T>(endpoint, schema, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T = unknown>(endpoint: string, schema?: z.ZodSchema<T>, options?: RequestOptions) =>
    apiClient<T>(endpoint, schema, { ...options, method: 'DELETE' }),
};

