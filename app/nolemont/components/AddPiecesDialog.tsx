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
  Stack,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import { nolemontApi } from '@/app/nolemont/api';
import PiecesInput from '@/app/nolemont/components/PiecesInput';
import { getInventoryDisplayName, InventoryItem } from '@/app/nolemont/types';
import {
  cleanSerialNumbers,
  findDuplicateSerialNumber,
} from '@/app/nolemont/utils/inventoryPieces';

interface AddPiecesDialogProps {
  open: boolean;
  item: InventoryItem;
  onClose: () => void;
  onAdded: (item: InventoryItem) => void;
}

export default function AddPiecesDialog({
  open,
  item,
  onClose,
  onAdded,
}: AddPiecesDialogProps) {
  const { t } = useTranslation();
  const [serialInputs, setSerialInputs] = useState(['']);
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSerialInputs(['']);
    setQuantity(1);
    setError(null);
  }, [open]);

  const submit = async () => {
    const serialNumbers = cleanSerialNumbers(serialInputs);
    const duplicate = findDuplicateSerialNumber(
      serialNumbers,
      item.serialNumbers
    );
    if (item.serialTracked && serialNumbers.length === 0) {
      setError(t('pieces.serial_required'));
      return;
    }
    if (duplicate) {
      setError(t('pieces.serial_exists', { serialNumber: duplicate }));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      onAdded(
        await nolemontApi.inventory.addPieces(item, { serialNumbers, quantity })
      );
      toast.success(t('pieces.added'));
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('pieces.add_failed')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>{t('pieces.add')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography color="text.secondary">
            {t('pieces.add_description', {
              name: getInventoryDisplayName(item),
            })}
          </Typography>
          <ErrorAlert message={error} />
          <PiecesInput
            serialTracked={item.serialTracked}
            serialNumbers={serialInputs}
            quantity={quantity}
            unit={item.unit}
            onSerialNumbersChange={setSerialInputs}
            onQuantityChange={setQuantity}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={submit} disabled={saving}>
          {saving ? t('common.saving') : t('pieces.add')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
