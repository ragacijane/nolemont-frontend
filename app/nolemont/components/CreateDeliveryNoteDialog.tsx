'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';
import {
  ArticleTransfer,
  DeliveryNote,
  getInventoryDisplayName,
} from '@/app/nolemont/types';
import {
  getTotalQuantity,
  groupTransfersByRoute,
} from '@/app/nolemont/utils/deliveryNotes';
import { nowInput } from '@/app/nolemont/utils/format';

interface CreateDeliveryNoteDialogProps {
  open: boolean;
  transfers: ArticleTransfer[];
  onClose: () => void;
  /** Also called when only some of the delivery notes were created. */
  onCreated: (notes: DeliveryNote[], completed: boolean) => void;
}

/** Creates one delivery note per route from the selected transfers. */
export default function CreateDeliveryNoteDialog({
  open,
  transfers,
  onClose,
  onCreated,
}: CreateDeliveryNoteDialogProps) {
  const { t } = useTranslation();
  const { currentUser } = useCurrentUser();
  const [issuedAt, setIssuedAt] = useState(nowInput);
  const [issuePlace, setIssuePlace] = useState(
    t('delivery_notes.default_place')
  );
  const [issuedBy, setIssuedBy] = useState('');
  const [note, setNote] = useState('');
  const [receivers, setReceivers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const routes = useMemo(() => groupTransfersByRoute(transfers), [transfers]);

  useEffect(() => {
    if (!open) return;
    setIssuedAt(nowInput());
    setIssuedBy(currentUser?.name ?? '');
    setNote('');
    setReceivers({});
    setError(null);
  }, [currentUser?.name, open]);

  const submit = async () => {
    if (!issuedAt) {
      setError(t('delivery_notes.issued_at_required'));
      return;
    }
    setSaving(true);
    setError(null);
    const created: DeliveryNote[] = [];
    try {
      // One by one, so that note numbers follow the order on the screen.
      for (const route of routes) {
        created.push(
          await nolemontApi.deliveryNotes.create({
            transferIds: route.transfers.map(item => item.id),
            issuedAt: dayjs(issuedAt).toISOString(),
            issuePlace: issuePlace.trim(),
            issuedBy: issuedBy.trim(),
            receivedBy: (receivers[route.key] ?? '').trim(),
            note: note.trim(),
          })
        );
      }
      onCreated(created, true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('delivery_notes.failed')
      );
      if (created.length > 0) onCreated(created, false);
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
      <DialogTitle>
        {routes.length > 1
          ? t('delivery_notes.create_many')
          : t('delivery_notes.create')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <ErrorAlert message={error} />
          {routes.length > 1 && (
            <Alert severity="info">
              {t('delivery_notes.many_routes', { total: routes.length })}
            </Alert>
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
          {routes.map(route => (
            <Box
              key={route.key}
              sx={{
                p: 2,
                border: theme => `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
              }}
            >
              <Typography fontWeight={700}>
                {route.fromLocation.name} → {route.toLocation.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('delivery_notes.route_summary', {
                  tools: route.transfers
                    .map(
                      item =>
                        `${getInventoryDisplayName(item.article)} (${item.quantity})`
                    )
                    .join(', '),
                  total: getTotalQuantity(route.transfers),
                })}
              </Typography>
              <TextField
                label={t('delivery_notes.received_by')}
                fullWidth
                size="small"
                value={receivers[route.key] ?? ''}
                onChange={event =>
                  setReceivers(previous => ({
                    ...previous,
                    [route.key]: event.target.value,
                  }))
                }
              />
            </Box>
          ))}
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
          disabled={saving || routes.length === 0}
        >
          {saving ? t('common.saving') : t('delivery_notes.create_short')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
