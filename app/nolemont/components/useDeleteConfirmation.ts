'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';

interface Options<T> {
  onDelete: (item: T) => Promise<void>;
  onDeleted?: (item: T) => void | Promise<void>;
}

/**
 * State for ConfirmDeleteDialog: the dialog closes only after a
 * successful delete, a double submit is blocked, and errors stay in the dialog.
 */
export function useDeleteConfirmation<T>({ onDelete, onDeleted }: Options<T>) {
  const { t } = useTranslation();
  // target stays set while the dialog closes so that its content does not flash.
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
          : t('common.delete_failed')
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
