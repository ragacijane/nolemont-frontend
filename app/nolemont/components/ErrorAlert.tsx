'use client';

import { useEffect, useRef } from 'react';
import { Alert } from '@mui/material';

/** Error in a form or dialog; scrolls into view so that it is never missed. */
export default function ErrorAlert({ message }: { message: string | null }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (message) ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [message]);

  if (!message) return null;
  return (
    <Alert ref={ref} severity="error">
      {message}
    </Alert>
  );
}
