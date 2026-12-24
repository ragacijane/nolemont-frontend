/** Says what could not be loaded and why. */
export const describeLoadError = (subject: string, error: unknown) =>
  error instanceof Error ? `${subject} ${error.message}` : subject;
