'use client';

import { useState } from 'react';

interface Options<T> {
  onDelete: (item: T) => Promise<void>;
  onDeleted?: (item: T) => void | Promise<void>;
}

/**
 * Stanje delete potvrde za ConfirmDeleteDialog: dijalog se zatvara samo nakon
 * uspešnog brisanja, dvostruki submit je blokiran, a greška ostaje u dijalogu.
 */
export function useDeleteConfirmation<T>({ onDelete, onDeleted }: Options<T>) {
  // target ostaje postavljen dok se dijalog zatvara da sadržaj ne "trepne".
  const [target, setTarget] = useState<T | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = (item: T) => {
    setTarget(item);
    setError(null);
    setOpen(true);
  };

  const close = () => {
    if (!loading) setOpen(false);
  };

  const confirm = async () => {
    if (!target || loading) return;
    setLoading(true);
    setError(null);
    try {
      await onDelete(target);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Brisanje nije uspelo.'
      );
      setLoading(false);
      return;
    }
    setLoading(false);
    setOpen(false);
    await onDeleted?.(target);
  };

  return {
    target,
    request,
    dialogProps: { open, loading, error, onClose: close, onConfirm: confirm },
  };
}
