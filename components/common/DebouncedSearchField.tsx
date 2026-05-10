'use client';

import { useEffect, useRef, useState } from 'react';
import TextField from '@mui/material/TextField';

interface DebouncedSearchFieldProps {
  onDebouncedChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

export default function DebouncedSearchField({
  onDebouncedChange,
  placeholder = '',
  debounceMs = 400,
}: DebouncedSearchFieldProps) {
  const [value, setValue] = useState('');
  const callbackRef = useRef(onDebouncedChange);
  const isFirstRender = useRef(true);

  useEffect(() => {
    callbackRef.current = onDebouncedChange;
  }, [onDebouncedChange]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timeoutId = window.setTimeout(() => {
      callbackRef.current(value);
    }, debounceMs);

    return () => window.clearTimeout(timeoutId);
  }, [value, debounceMs]);

  return (
    <TextField
      value={value}
      onChange={event => setValue(event.target.value)}
      placeholder={placeholder}
      size="small"
      fullWidth
    />
  );
}
