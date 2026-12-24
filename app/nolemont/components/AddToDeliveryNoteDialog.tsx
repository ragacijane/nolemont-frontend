'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import RouteTransfers, {
  useRouteChoice,
} from '@/app/nolemont/components/RouteTransfers';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import { ArticleTransfer, DeliveryNote } from '@/app/nolemont/types';
import { formatDateTime } from '@/app/nolemont/utils/format';
import { describeLoadError } from '@/app/nolemont/utils/loadError';

interface AddToDeliveryNoteDialogProps {
  open: boolean;
  transfers: ArticleTransfer[];
  onClose: () => void;
  onAdded: (note: DeliveryNote) => void;
}

/** Adds the selected transfers to an existing note with the same route. */
export default function AddToDeliveryNoteDialog({
  open,
  transfers,
  onClose,
  onAdded,
}: AddToDeliveryNoteDialogProps) {
  const { t } = useTranslation();
  const { routes, route, setRouteKey } = useRouteChoice(open, transfers);
  /** Null while the notes are loading. */
  const [notes, setNotes] = useState<DeliveryNote[] | null>(null);
  const [noteId, setNoteId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fromId = route?.fromLocation.id;
  const toId = route?.toLocation.id;

  useEffect(() => {
    if (!open || !fromId || !toId) return undefined;
    let active = true;
    setNotes(null);
    setNoteId('');
    setError(null);
    nolemontApi.deliveryNotes
      .list({ locationId: fromId })
      .then(rows => {
        if (!active) return;
        // Newest first, as the server returns them.
        const sameRoute = rows.filter(
          row => row.fromLocation.id === fromId && row.toLocation.id === toId
        );
        setNotes(sameRoute);
        setNoteId(sameRoute[0]?.id ?? '');
      })
      .catch(loadError => {
        if (active)
          setError(
            describeLoadError(t('delivery_notes.list_unavailable'), loadError)
          );
      });
    return () => {
      active = false;
    };
  }, [fromId, open, t, toId]);

  const submit = async () => {
    if (!route || !noteId) return;
    setSaving(true);
    setError(null);
    try {
      onAdded(
        await nolemontApi.deliveryNotes.update(noteId, {
          addTransferIds: route.transfers.map(item => item.id),
        })
      );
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
      open={open}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>{t('delivery_notes.add_to_existing')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <ErrorAlert message={error} />
          {route && (
            <RouteTransfers
              routes={routes}
              route={route}
              disabled={saving}
              onChange={setRouteKey}
            />
          )}
          {!notes && !error && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={28} />
            </Box>
          )}
          {notes?.length === 0 && (
            <Alert severity="warning">
              {t('delivery_notes.none_on_route')}
            </Alert>
          )}
          {notes && notes.length > 0 && (
            <TextField
              select
              label={t('delivery_notes.note')}
              value={noteId}
              onChange={event => setNoteId(event.target.value)}
            >
              {notes.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.number}, {formatDateTime(item.issuedAt)}
                  {item.receivedBy && `, ${item.receivedBy}`}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>
          {t('common.cancel')}
        </Button>
        <Button
          variant="contained"
          onClick={submit}
          disabled={saving || !noteId}
        >
          {saving ? t('common.saving') : t('common.add')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
