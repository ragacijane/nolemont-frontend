'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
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
import { InventoryItem, InventoryLocation } from '@/app/nolemont/types';

interface TransferDialogProps {
  open: boolean;
  articles: InventoryItem[];
  locations: InventoryLocation[];
  initialArticleId?: string;
  onClose: () => void;
  onCompleted: () => void | Promise<void>;
}

export default function TransferDialog({
  open,
  articles,
  locations,
  initialArticleId,
  onClose,
  onCompleted,
}: TransferDialogProps) {
  const [articleId, setArticleId] = useState(initialArticleId ?? '');
  const [fromLocationId, setFromLocationId] = useState('');
  const [toLocationId, setToLocationId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const article = articles.find(item => item.id === articleId);
  const sourceAllocations =
    article?.allocations.filter(item => item.quantity > 0) ?? [];
  const source = sourceAllocations.find(
    item => item.locationId === fromLocationId
  );

  useEffect(() => {
    if (!open) return;
    const selectedId = initialArticleId ?? articles[0]?.id ?? '';
    const selected = articles.find(item => item.id === selectedId);
    setArticleId(selectedId);
    setFromLocationId(selected?.allocations[0]?.locationId ?? '');
    setToLocationId('');
    setQuantity(1);
    setNote('');
    setError(null);
    setDate(new Date().toISOString().slice(0, 10));
  }, [articles, initialArticleId, open]);

  const locationNames = useMemo(
    () => new Map(locations.map(item => [item.id, item.name])),
    [locations]
  );
  const submit = async () => {
    if (!articleId || !fromLocationId || !toLocationId) {
      setError('Artikal, izvorna i odredišna lokacija su obavezni.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await nolemontApi.transfers.create({
        articleId,
        fromLocationId,
        toLocationId,
        quantity,
        date,
        note,
        createdBy: 'Prijavljeni korisnik',
      });
      toast.success('Premeštaj je uspešno evidentiran.');
      await onCompleted();
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Premeštaj nije uspeo.'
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
      <DialogTitle>Novo premeštanje</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            select
            label="Artikal"
            required
            value={articleId}
            disabled={Boolean(initialArticleId)}
            onChange={event => {
              const id = event.target.value;
              const next = articles.find(item => item.id === id);
              setArticleId(id);
              setFromLocationId(next?.allocations[0]?.locationId ?? '');
              setToLocationId('');
            }}
          >
            {articles.map(item => (
              <MenuItem key={item.id} value={item.id}>
                {item.brand ? `${item.brand} ` : ''}
                {item.modelNumber || item.name} ({item.id})
              </MenuItem>
            ))}
          </TextField>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label="Sa lokacije"
              required
              fullWidth
              value={fromLocationId}
              onChange={event => {
                setFromLocationId(event.target.value);
                setQuantity(1);
              }}
            >
              {sourceAllocations.map(allocation => (
                <MenuItem
                  key={allocation.locationId}
                  value={allocation.locationId}
                >
                  {locationNames.get(allocation.locationId)} (
                  {allocation.quantity} kom)
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Na lokaciju"
              required
              fullWidth
              value={toLocationId}
              onChange={event => setToLocationId(event.target.value)}
            >
              {locations
                .filter(item => item.id !== fromLocationId)
                .map(location => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.name}
                  </MenuItem>
                ))}
            </TextField>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Količina"
              type="number"
              required
              fullWidth
              value={quantity}
              inputProps={{ min: 1, max: source?.quantity ?? 1 }}
              onChange={event =>
                setQuantity(Math.max(1, Number(event.target.value)))
              }
              helperText={source ? `Dostupno: ${source.quantity}` : ''}
            />
            <TextField
              label="Datum"
              type="date"
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={date}
              onChange={event => setDate(event.target.value)}
            />
          </Stack>
          <TextField
            label="Napomena"
            multiline
            minRows={3}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>
          Otkaži
        </Button>
        <Button variant="contained" onClick={submit} disabled={saving}>
          {saving ? 'Čuvanje...' : 'Premesti'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
