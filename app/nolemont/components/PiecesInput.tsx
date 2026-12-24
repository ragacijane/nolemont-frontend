'use client';

import { useTranslation } from 'react-i18next';
import { TextField } from '@mui/material';
import { parseSerialNumbers } from '@/app/nolemont/utils/inventoryPieces';

interface PiecesInputProps {
  serialTracked: boolean;
  serialText: string;
  quantity: number;
  onSerialTextChange: (value: string) => void;
  onQuantityChange: (value: number) => void;
  unit?: string;
  hint?: string;
}

/** Input for new pieces: serial numbers (one per line) or just a quantity. */
export default function PiecesInput({
  serialTracked,
  serialText,
  quantity,
  onSerialTextChange,
  onQuantityChange,
  unit,
  hint,
}: PiecesInputProps) {
  const { t } = useTranslation();
  if (!serialTracked)
    return (
      <TextField
        label={t('common.quantity_in_unit', {
          unit: unit ?? t('common.piece_unit'),
        })}
        type="number"
        required
        fullWidth
        value={quantity}
        inputProps={{ min: 1 }}
        onChange={event =>
          onQuantityChange(Math.max(1, Math.trunc(Number(event.target.value))))
        }
      />
    );
  return (
    <TextField
      label={t('pieces.serial_numbers')}
      required
      multiline
      minRows={3}
      fullWidth
      value={serialText}
      onChange={event => onSerialTextChange(event.target.value)}
      helperText={t('pieces.input_hint_with_total', {
        hint: hint ?? t('pieces.input_hint'),
        total: parseSerialNumbers(serialText).length,
      })}
    />
  );
}
