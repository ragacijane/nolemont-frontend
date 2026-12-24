import { AxiosError, AxiosRequestConfig } from 'axios';
import { axiosInstance } from '@/app/backend.instance';
import { getErrorMessage } from '@/core/helpers/getErrorMessage';

/** Request error with a message that screens can show to the user. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Screens show the errors themselves, so the general toast is turned off. */
export const request = async <T>(config: AxiosRequestConfig): Promise<T> => {
  try {
    const { data } = await axiosInstance.request<T>({
      ...config,
      skipErrorToast: true,
    });
    return data;
  } catch (error) {
    throw new ApiError(
      getErrorMessage(error),
      error instanceof AxiosError ? error.response?.status : undefined
    );
  }
};

/** A record that somebody else has already deleted counts as deleted. */
export const removeRequest = async (url: string): Promise<void> => {
  try {
    await request({ method: 'delete', url });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
};

/** Leaves out empty filters and the value "All". */
export const toQueryParams = (query: object) =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== '' && value !== 'All'
    )
  );
