'use client';

import { useTranslation } from 'react-i18next';
import { ClipboardEvent, KeyboardEvent, useEffect, useRef } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  cleanSerialNumbers,
  splitSerialNumbers,
} from '@/app/nolemont/utils/inventoryPieces';

interface PiecesInputProps {
  serialTracked: boolean;
  /** One value per input; empty inputs are ignored when saving. */
  serialNumbers: string[];
  quantity: number;
  onSerialNumbersChange: (value: string[]) => void;
  onQuantityChange: (value: number) => void;
  unit?: string;
  hint?: string;
}

/** Input for new pieces: one input per serial number or just a quantity. */
export default function PiecesInput({
  serialTracked,
  serialNumbers,
  quantity,
  onSerialNumbersChange,
  onQuantityChange,
  unit,
  hint,
}: PiecesInputProps) {
  const { t } = useTranslation();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const focusIndex = useRef<number | null>(null);

  // A new input exists only after the next render.
  useEffect(() => {
    if (focusIndex.current === null) return;
    inputs.current[focusIndex.current]?.focus();
    focusIndex.current = null;
  }, [serialNumbers]);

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

  const replace = (index: number, values: string[]) =>
    onSerialNumbersChange([
      ...serialNumbers.slice(0, index),
      ...values,
      ...serialNumbers.slice(index + 1),
    ]);
  const add = () => {
    focusIndex.current = serialNumbers.length;
    onSerialNumbersChange([...serialNumbers, '']);
  };
  /** Barcode scanners also press Enter after each number. */
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (index < serialNumbers.length - 1) inputs.current[index + 1]?.focus();
    else if (serialNumbers[index].trim()) add();
  };
  /** A copied list fills one input per number. */
  const handlePaste = (event: ClipboardEvent, index: number) => {
    const pasted = splitSerialNumbers(event.clipboardData.getData('text'));
    if (pasted.length < 2) return;
    event.preventDefault();
    const current = serialNumbers[index].trim();
    replace(index, current ? [current, ...pasted] : pasted);
  };

  return (
    <Stack spacing={1.5}>
      {serialNumbers.map((serialNumber, index) => (
        <TextField
          // eslint-disable-next-line react/no-array-index-key
          key={index}
          label={`${t('pieces.serial_number')} ${index + 1}`}
          required={index === 0}
          fullWidth
          value={serialNumber}
          inputRef={element => {
            inputs.current[index] = element;
          }}
          onChange={event => replace(index, [event.target.value])}
          onKeyDown={event => handleKeyDown(event, index)}
          onPaste={event => handlePaste(event, index)}
          InputProps={{
            endAdornment: serialNumbers.length > 1 && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  edge="end"
                  aria-label={t('pieces.remove_serial_input', {
                    number: index + 1,
                  })}
                  onClick={() => replace(index, [])}
                >
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      ))}
      <Box>
        <Button startIcon={<AddRoundedIcon />} onClick={add}>
          {t('pieces.add_serial_input')}
        </Button>
      </Box>
      <Typography variant="caption" color="text.secondary">
        {t('pieces.input_hint_with_total', {
          hint: hint ?? t('pieces.input_hint'),
          total: cleanSerialNumbers(serialNumbers).length,
        })}
      </Typography>
    </Stack>
  );
}
