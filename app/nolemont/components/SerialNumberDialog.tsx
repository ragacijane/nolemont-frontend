'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import toast from 'react-hot-toast';
import { nolemontApi } from '@/app/nolemont/api';
import {
  SERIAL_NUMBER_STATUSES,
  STATUS_LABEL_KEYS,
} from '@/app/nolemont/constants';
import {
  InventoryItem,
  SerialNumberInput,
  ToolSerialNumber,
} from '@/app/nolemont/types';

interface SerialNumberDialogProps {
  itemId: string;
  /** The piece being edited; null closes the dialog. */
  piece: ToolSerialNumber | null;
  onClose: () => void;
  onSaved: (item: InventoryItem) => void;
}

export default function SerialNumberDialog({
  itemId,
  piece,
  onClose,
  onSaved,
}: SerialNumberDialogProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState<SerialNumberInput>({
    serialNumber: '',
    note: '',
    status: 'AVAILABLE',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!piece) return;
    const { serialNumber, note, status } = piece;
    setForm({ serialNumber, note, status });
    setError(null);
  }, [piece]);

  const submit = async () => {
    if (!piece) return;
    if (!form.serialNumber.trim()) {
      setError(t('pieces.serial_number_required'));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      onSaved(
        await nolemontApi.inventory.updateSerialNumber(itemId, piece.id, form)
      );
      toast.success(t('pieces.updated'));
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('common.save_failed')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={Boolean(piece)}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>{t('pieces.edit')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <ErrorAlert message={error} />
          <TextField
            label={t('pieces.serial_number')}
            required
            value={form.serialNumber}
            onChange={event =>
              setForm(previous => ({
                ...previous,
                serialNumber: event.target.value,
              }))
            }
          />
          <TextField
            select
            label={t('pieces.condition')}
            value={form.status}
            onChange={event =>
              setForm(previous => ({
                ...previous,
                status: event.target.value as SerialNumberInput['status'],
              }))
            }
          >
            {SERIAL_NUMBER_STATUSES.map(status => (
              <MenuItem key={status} value={status}>
                {status === 'AVAILABLE'
                  ? t('status.working')
                  : t(STATUS_LABEL_KEYS[status])}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label={t('common.note')}
            multiline
            minRows={2}
            value={form.note}
            onChange={event =>
              setForm(previous => ({ ...previous, note: event.target.value }))
            }
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={submit} disabled={saving}>
          {saving ? t('common.saving') : t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
