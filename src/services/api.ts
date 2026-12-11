import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG } from '@/constants';
import { API_ENDPOINTS } from '@/constants/api';
import { tokenStorage } from '@/utils/storage';
import { notifyRequestEnd, notifyRequestStart } from '@/services/loadingBridge';
import { emitSessionInvalid } from '@/services/sessionEvents';
import { PREVIEW_MODE } from '@/config/previewMode';
import { previewAdapter } from '@/services/previewCatalog';

export type AppRequestConfig = InternalAxiosRequestConfig & {
  skipAppProgress?: boolean;
  _retry?: boolean;
  _progressStarted?: boolean;
};

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  ...(PREVIEW_MODE ? { adapter: previewAdapter } : {}),
});

const isAuthSkipRefresh = (url?: string) =>
  Boolean(
    url &&
      (url.includes('/auth/login') ||
        url.includes('/auth/register') ||
        url.includes('/auth/refresh') ||
        url.includes('/auth/logout')),
  );

apiClient.interceptors.request.use(
  async (config: AppRequestConfig) => {
    const tokens = await tokenStorage.getTokens();
    if (tokens?.accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    if (!config.skipAppProgress && !config._progressStarted) {
      config._progressStarted = true;
      notifyRequestStart();
    }
    return config;
  },
  error => Promise.reject(error),
);

const finishProgress = (config?: AppRequestConfig) => {
  if (config?._progressStarted) {
    config._progressStarted = false;
    notifyRequestEnd();
  }
};

apiClient.interceptors.response.use(
  response => {
    finishProgress(response.config as AppRequestConfig);
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as AppRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthSkipRefresh(originalRequest.url)
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const tokens = await tokenStorage.getTokens();
        if (!tokens?.refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(
          `${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
          { refreshToken: tokens.refreshToken },
        );

        const payload = response.data?.data || {};
        const accessToken = payload.tokens?.accessToken || payload.accessToken;
        const refreshToken = payload.tokens?.refreshToken || payload.refreshToken;
        if (!accessToken || !refreshToken) {
          throw new Error('Invalid refresh response');
        }
        await tokenStorage.setTokens(accessToken, refreshToken);
        processQueue(null, accessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await tokenStorage.clearTokens();
        emitSessionInvalid();
        finishProgress(originalRequest);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    finishProgress(originalRequest);
    return Promise.reject(error);
  },
);

export const unwrapData = <T>(response: { data?: { data?: T } }): T => {
  const data = response.data?.data;
  if (data === undefined || data === null) {
    throw new Error('INVALID_RESPONSE');
  }
  return data;
};

export const unwrapList = <T>(response: { data?: { data?: T[] } }): T[] => {
  const data = response.data?.data;
  return Array.isArray(data) ? data : [];
};

export type PagedResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};

export const unwrapPaged = <T>(response: {
  data?: { data?: T[]; total?: number; page?: number; limit?: number };
}): PagedResult<T> => ({
  items: Array.isArray(response.data?.data) ? response.data.data : [],
  total: Number(response.data?.total ?? 0),
  page: Number(response.data?.page ?? 1),
  limit: Number(response.data?.limit ?? 50),
});

const SAFE_CLIENT_MESSAGES: Record<string, string> = {
  INVALID_RESPONSE: 'The server returned an unexpected response.',
};

const isUnsafeMessage = (value: string) =>
  value.length > 180 ||
  /stack|mongodb|sql|econn|enotfound|etimedout|secret|token|password|at\s+\S+\s+\(/i.test(
    value,
  );

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const raw = error.response?.data?.message;
    const url = error.config?.url || '';
    const isCredentialRequest = isAuthSkipRefresh(url) || /forgot|otp|reset-password|verify/i.test(url);
    if (status === 401 && !isCredentialRequest) {
      return 'Your session has expired. Please sign in again.';
    }
    if (status === 403) {
      return 'You do not have permission to perform this action.';
    }
    if (!error.response) {
      return 'Network error. Check your connection and try again.';
    }
    if (typeof raw === 'string' && raw.trim() && !isUnsafeMessage(raw)) {
      return raw.trim();
    }
    if (status && status >= 500) {
      return 'The service is temporarily unavailable. Try again shortly.';
    }
    return 'An unexpected error occurred';
  }
  if (error instanceof Error) {
    return SAFE_CLIENT_MESSAGES[error.message] || 'An unexpected error occurred';
  }
  return 'An unexpected error occurred';
};
