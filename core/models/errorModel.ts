/**
 * Error response interface for API error handling
 * @category Types
 */
export interface ErrorResponse {
  /** Error type */
  error: string;
  /** Detailed error message */
  message: ErrorResponseMessage | string | string[];
  /** HTTP status code */
  statusCode: number;
}

/**
 * Error response message details
 * @category Types
 */
export interface ErrorResponseMessage {
  /** Array of error messages */
  message: string[] | string;
  /** Optional error code */
  code?: number;
}

export const extractErrorMessages = (
  errorResponse?: ErrorResponse | null
): string[] => {
  const message = errorResponse?.message;

  if (!message) {
    return [];
  }

  if (typeof message === 'string') {
    return [message];
  }

  if (Array.isArray(message)) {
    return message.filter(
      (item): item is string => typeof item === 'string' && item.length > 0
    );
  }

  if (typeof message.message === 'string') {
    return [message.message];
  }

  if (Array.isArray(message.message)) {
    return message.message.filter(
      (item): item is string => typeof item === 'string' && item.length > 0
    );
  }

  return [];
};

/**
 * Generic error interface
 * @category Types
 */
export interface Error {
  /** Error message */
  message: string;
  /** Error stack trace */
  stack?: string;
}
