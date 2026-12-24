import { AxiosError } from 'axios';
import i18n from '@/i18n';
import { ErrorResponseDto } from '@/core/api-types';

const FALLBACK_KEYS: Record<number, string> = {
  400: 'errors.bad_request',
  401: 'errors.unauthorized',
  403: 'errors.forbidden',
  404: 'errors.not_found',
};

/** Clear text for the user, taken from the backend when it explains the problem. */
export const getErrorMessage = (error: unknown): string => {
  if (!(error instanceof AxiosError)) return i18n.t('errors.request_failed');
  if (!error.response) return i18n.t('errors.server_unavailable');

  const { status, data } = error.response as {
    status: number;
    data?: Partial<ErrorResponseDto>;
  };
  if (status >= 500) return i18n.t('errors.server');

  const details = Array.isArray(data?.errors) ? data.errors.join(' ') : '';
  return (
    details ||
    data?.message ||
    i18n.t(FALLBACK_KEYS[status] ?? 'errors.request_failed')
  );
};
