import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';
import { ErrorResponseDto } from '../core/api-types';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Do not show an error toast for this request. */
    skipErrorToast?: boolean;
    /** Do not try to refresh the session or redirect when this request returns 401. */
    skipAuthRefresh?: boolean;
  }
}

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _authRetried?: boolean;
};

export const SIGNIN_PATH = '/signin';

const isOnSignInPage = () =>
  typeof window !== 'undefined' && window.location.pathname === SIGNIN_PATH;

/**
 * Requests go to `/api/v1` on the frontend origin and Next.js forwards them to
 * the backend (see `rewrites` in next.config.js), so the backend's httpOnly
 * auth cookies stay first-party.
 */
export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api/v1',
  withCredentials: true,
});

let refreshRequest: Promise<void> | null = null;

/** Refreshes the auth cookies once, even when several requests fail together. */
const refreshSession = () => {
  if (!refreshRequest) {
    refreshRequest = axiosInstance
      .get('/auth/refresh', { skipAuthRefresh: true, skipErrorToast: true })
      .then(() => undefined)
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
};

const showErrorToast = (error: AxiosError) => {
  if (typeof window === 'undefined' || error.config?.skipErrorToast) {
    return;
  }

  if (!error.response) {
    toast.error('Network error or server unavailable');
    return;
  }

  const data = error.response.data as ErrorResponseDto | undefined;

  if (data?.message) {
    toast.error(data.message);
  } else if (data?.errors && data.errors.length > 0) {
    toast.error(data.errors[0]);
  } else {
    toast.error('An unexpected error occurred');
  }
};

const onResponseError = async (error: AxiosError): Promise<unknown> => {
  const config = error.config as RetriableRequestConfig | undefined;
  const isUnauthorized = error.response?.status === 401;

  if (
    isUnauthorized &&
    config &&
    !config.skipAuthRefresh &&
    !config._authRetried
  ) {
    config._authRetried = true;

    try {
      await refreshSession();
      return axiosInstance(config);
    } catch {
      // Refresh failed: continue with the normal 401 handling below.
    }
  }

  showErrorToast(error);

  if (isUnauthorized && !config?.skipAuthRefresh && !isOnSignInPage()) {
    window.location.href = SIGNIN_PATH;
  }

  return Promise.reject(error);
};

axiosInstance.interceptors.response.use(response => response, onResponseError);
