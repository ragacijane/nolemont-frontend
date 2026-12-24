'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import RouteTransfers, {
  useRouteChoice,
} from '@/app/nolemont/components/RouteTransfers';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';
import {
  ArticleTransfer,
  DeliveryNote,
  InventoryLocation,
} from '@/app/nolemont/types';
import { nowInput } from '@/app/nolemont/utils/format';

interface CreateDeliveryNoteDialogProps {
  open: boolean;
  transfers: ArticleTransfer[];
  /** Used to fill in the manager of the destination. */
  locations: InventoryLocation[];
  onClose: () => void;
  onCreated: (note: DeliveryNote) => void;
}

/** Creates a delivery note for one route of the selected transfers. */
export default function CreateDeliveryNoteDialog({
  open,
  transfers,
  locations,
  onClose,
  onCreated,
}: CreateDeliveryNoteDialogProps) {
  const { t } = useTranslation();
  const { currentUser } = useCurrentUser();
  const { routes, route, setRouteKey } = useRouteChoice(open, transfers);
  const [issuedAt, setIssuedAt] = useState(nowInput);
  const [issuePlace, setIssuePlace] = useState(
    t('delivery_notes.default_place')
  );
  const [issuedBy, setIssuedBy] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const manager =
    locations.find(item => item.id === route?.toLocation.id)?.primaryContact ??
    '';

  useEffect(() => {
    if (!open) return;
    setIssuedAt(nowInput());
    setIssuedBy(currentUser?.name ?? '');
    setNote('');
    setError(null);
  }, [currentUser?.name, open]);

  // Another destination has another manager.
  useEffect(() => {
    if (open) setReceivedBy(manager);
  }, [manager, open, route?.key]);

  const submit = async () => {
    if (!route) return;
    if (!issuedAt) {
      setError(t('delivery_notes.issued_at_required'));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      onCreated(
        await nolemontApi.deliveryNotes.create({
          transferIds: route.transfers.map(item => item.id),
          issuedAt: dayjs(issuedAt).toISOString(),
          issuePlace: issuePlace.trim(),
          issuedBy: issuedBy.trim(),
          receivedBy: receivedBy.trim(),
          note: note.trim(),
        })
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('delivery_notes.failed')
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
      <DialogTitle>{t('delivery_notes.create')}</DialogTitle>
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
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label={t('delivery_notes.issued_at')}
              type="datetime-local"
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={issuedAt}
              onChange={event => setIssuedAt(event.target.value)}
            />
            <TextField
              label={t('delivery_notes.issue_place')}
              fullWidth
              value={issuePlace}
              onChange={event => setIssuePlace(event.target.value)}
            />
          </Stack>
          <TextField
            label={t('delivery_notes.issued_by')}
            value={issuedBy}
            onChange={event => setIssuedBy(event.target.value)}
          />
          <TextField
            label={t('delivery_notes.received_by')}
            value={receivedBy}
            onChange={event => setReceivedBy(event.target.value)}
            helperText={
              manager
                ? t('delivery_notes.manager_filled')
                : t('delivery_notes.manager_missing')
            }
          />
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
        <Button
          variant="contained"
          onClick={submit}
          disabled={saving || !route}
        >
          {saving ? t('common.saving') : t('delivery_notes.create_short')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
