'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import { nolemontApi } from '@/app/nolemont/api';
import { PieceStatusChip } from '@/app/nolemont/components/StatusChips';
import {
  getInventoryDisplayName,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';
import { todayInput } from '@/app/nolemont/utils/format';

interface TransferDialogProps {
  open: boolean;
  articles: InventoryItem[];
  locations: InventoryLocation[];
  initialArticleId?: string;
  onClose: () => void;
  onCompleted: () => void | Promise<void>;
}

const getDefaultSource = (item?: InventoryItem) =>
  item?.allocations[0]?.locationId ?? '';

export default function TransferDialog({
  open,
  articles,
  locations,
  initialArticleId,
  onClose,
  onCompleted,
}: TransferDialogProps) {
  const { t } = useTranslation();
  const [articleId, setArticleId] = useState(initialArticleId ?? '');
  const [fromLocationId, setFromLocationId] = useState('');
  const [toLocationId, setToLocationId] = useState('');
  const [pieceIds, setPieceIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(todayInput);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const article = articles.find(item => item.id === articleId);
  const allocations = article?.allocations ?? [];
  const available =
    allocations.find(item => item.locationId === fromLocationId)?.quantity ?? 0;
  const pieces = (article?.serialNumbers ?? []).filter(
    piece => piece.locationId === fromLocationId
  );
  const locationNames = useMemo(
    () => new Map(locations.map(item => [item.id, item.name])),
    [locations]
  );

  // Pieces and quantity are valid only for the chosen tool and source.
  const selectSource = (locationId: string) => {
    setFromLocationId(locationId);
    setToLocationId(current => (current === locationId ? '' : current));
    setPieceIds([]);
    setQuantity(1);
  };
  const selectArticle = (item?: InventoryItem) => {
    setArticleId(item?.id ?? '');
    selectSource(getDefaultSource(item));
  };

  // Only on opening: refreshing the list must not reset the input.
  useEffect(() => {
    if (!open) return;
    selectArticle(articles.find(item => item.id === initialArticleId));
    setToLocationId('');
    setNote('');
    setError(null);
    setDate(todayInput());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const togglePiece = (id: string) =>
    setPieceIds(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );

  const submit = async () => {
    if (!article || !fromLocationId || !toLocationId || !date) {
      const missingFields = [
        !article && t('tools.tool'),
        !fromLocationId && t('common.from'),
        !toLocationId && t('common.to'),
        !date && t('common.date'),
      ].filter(Boolean);
      setError(
        t('common.required_fields', { fields: missingFields.join(', ') })
      );
      return;
    }
    if (article.serialTracked && pieceIds.length === 0) {
      setError(t('transfers.piece_required'));
      return;
    }
    if (!article.serialTracked && quantity > available) {
      setError(
        t('transfers.not_enough', {
          available,
          quantity,
          unit: article.unit,
        })
      );
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await nolemontApi.transfers.create({
        articleId,
        fromLocationId,
        toLocationId,
        date,
        note: note.trim(),
        ...(article.serialTracked
          ? { serialNumberIds: pieceIds }
          : { quantity }),
      });
      toast.success(t('transfers.created'));
      onClose();
      await onCompleted();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('transfers.failed')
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
      <DialogTitle>{t('transfers.new')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <ErrorAlert message={error} />
          <Autocomplete
            options={articles}
            value={article ?? null}
            disabled={Boolean(initialArticleId)}
            onChange={(_event, value) => selectArticle(value ?? undefined)}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            getOptionLabel={item =>
              `${getInventoryDisplayName(item)} (${item.code})`
            }
            noOptionsText={t('tools.none')}
            clearText={t('common.clear')}
            openText={t('common.open')}
            closeText={t('common.close')}
            renderInput={params => (
              <TextField {...params} label={t('tools.tool')} required />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label={t('common.from')}
              required
              fullWidth
              value={fromLocationId}
              disabled={!article}
              onChange={event => selectSource(event.target.value)}
            >
              {allocations.map(allocation => (
                <MenuItem
                  key={allocation.locationId}
                  value={allocation.locationId}
                >
                  {locationNames.get(allocation.locationId)} (
                  {allocation.quantity} {article?.unit})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('common.to')}
              required
              fullWidth
              value={toLocationId}
              onChange={event => setToLocationId(event.target.value)}
            >
              {locations
                .filter(item => item.id !== fromLocationId && !item.closedAt)
                .map(location => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.name}
                  </MenuItem>
                ))}
            </TextField>
          </Stack>
          {article?.serialTracked && pieces.length > 0 && (
            <Box
              sx={{
                border: theme => `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ px: 2, py: 0.5, bgcolor: 'grey.50' }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={pieceIds.length === pieces.length}
                      indeterminate={
                        pieceIds.length > 0 && pieceIds.length < pieces.length
                      }
                      onChange={(_event, checked) =>
                        setPieceIds(checked ? pieces.map(item => item.id) : [])
                      }
                    />
                  }
                  label={t('transfers.select_all_pieces')}
                />
                <Typography variant="body2" color="text.secondary">
                  {t('transfers.selected_pieces', {
                    selected: pieceIds.length,
                    total: pieces.length,
                  })}
                </Typography>
              </Stack>
              <Box sx={{ maxHeight: 240, overflowY: 'auto', px: 2, py: 0.5 }}>
                {pieces.map(piece => (
                  <Stack
                    key={piece.id}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={pieceIds.includes(piece.id)}
                          onChange={() => togglePiece(piece.id)}
                        />
                      }
                      label={piece.serialNumber}
                    />
                    {piece.status !== 'AVAILABLE' && (
                      <PieceStatusChip piece={piece} />
                    )}
                  </Stack>
                ))}
              </Box>
            </Box>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            {article && !article.serialTracked && (
              <TextField
                label={t('common.quantity_in_unit', { unit: article.unit })}
                type="number"
                required
                fullWidth
                value={quantity}
                inputProps={{ min: 1, max: available }}
                onChange={event =>
                  setQuantity(
                    Math.max(1, Math.trunc(Number(event.target.value)))
                  )
                }
                helperText={t('transfers.available', { available })}
              />
            )}
            <TextField
              label={t('common.date')}
              type="date"
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={date}
              onChange={event => setDate(event.target.value)}
            />
          </Stack>
          <TextField
            label={t('common.note')}
            multiline
            minRows={2}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={submit} disabled={saving}>
          {saving ? t('common.saving') : t('transfers.move')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
