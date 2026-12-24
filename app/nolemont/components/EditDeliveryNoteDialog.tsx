'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import {
  ArticleTransfer,
  DeliveryNote,
  getInventoryDisplayName,
} from '@/app/nolemont/types';
import { formatDate, toDateTimeInput } from '@/app/nolemont/utils/format';
import { describeLoadError } from '@/app/nolemont/utils/loadError';

interface EditDeliveryNoteDialogProps {
  /** The note being changed; null closes the dialog. */
  note: DeliveryNote | null;
  onClose: () => void;
  onSaved: (note: DeliveryNote) => void;
}

interface TransferListProps {
  transfers: ArticleTransfer[];
  emptyText: string;
  actionLabel: string;
  actionColor: 'error' | 'primary';
  disabled: boolean;
  onAction: (transfer: ArticleTransfer) => void;
}

const TransferList = ({
  transfers,
  emptyText,
  actionLabel,
  actionColor,
  disabled,
  onAction,
}: TransferListProps) => {
  const { t } = useTranslation();
  if (transfers.length === 0)
    return (
      <Typography variant="body2" color="text.secondary">
        {emptyText}
      </Typography>
    );
  return (
    <Stack divider={<Divider flexItem />}>
      {transfers.map(transfer => {
        const name = getInventoryDisplayName(transfer.article);
        return (
          <Stack
            key={transfer.id}
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
            sx={{ py: 1 }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600}>
                {name}, {transfer.quantity} {transfer.article.unit}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {transfer.article.code}, {formatDate(transfer.date)}
                {transfer.serialNumbers.length > 0 &&
                  ` ${t('pieces.serial_number_short')} ${transfer.serialNumbers.join(', ')}`}
              </Typography>
            </Box>
            <Button
              size="small"
              color={actionColor}
              disabled={disabled}
              aria-label={`${actionLabel}: ${name}`}
              onClick={() => onAction(transfer)}
            >
              {actionLabel}
            </Button>
          </Stack>
        );
      })}
    </Stack>
  );
};

/** Changes the details and the items of an issued delivery note. */
export default function EditDeliveryNoteDialog({
  note,
  onClose,
  onSaved,
}: EditDeliveryNoteDialogProps) {
  const { t } = useTranslation();
  const [issuedAt, setIssuedAt] = useState('');
  const [issuePlace, setIssuePlace] = useState('');
  const [issuedBy, setIssuedBy] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [text, setText] = useState('');
  const [items, setItems] = useState<ArticleTransfer[]>([]);
  /** Transfers without a delivery note on the same route. */
  const [available, setAvailable] = useState<ArticleTransfer[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!note) return undefined;
    let active = true;
    setIssuedAt(toDateTimeInput(note.issuedAt));
    setIssuePlace(note.issuePlace);
    setIssuedBy(note.issuedBy);
    setReceivedBy(note.receivedBy);
    setText(note.note);
    setItems(note.transfers);
    setAvailable([]);
    setError(null);
    nolemontApi.transfers
      .list({ locationId: note.fromLocation.id, hasDeliveryNote: false })
      .then(rows => {
        if (!active) return;
        const sameRoute = rows.filter(
          row =>
            row.fromLocation.id === note.fromLocation.id &&
            row.toLocation.id === note.toLocation.id
        );
        // Items removed before the list arrived are already in it.
        setAvailable(previous => [...previous, ...sameRoute]);
      })
      .catch(loadError => {
        if (active)
          setError(describeLoadError(t('transfers.unavailable'), loadError));
      });
    return () => {
      active = false;
    };
  }, [note, t]);

  if (!note) return null;

  const remove = (transfer: ArticleTransfer) => {
    setItems(previous => previous.filter(item => item.id !== transfer.id));
    setAvailable(previous => [transfer, ...previous]);
  };
  const add = (transfer: ArticleTransfer) => {
    setAvailable(previous => previous.filter(item => item.id !== transfer.id));
    setItems(previous => [...previous, transfer]);
  };

  const submit = async () => {
    if (!issuedAt) {
      setError(t('delivery_notes.issued_at_required'));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const before = note.transfers.map(item => item.id);
      const after = items.map(item => item.id);
      onSaved(
        await nolemontApi.deliveryNotes.update(note.id, {
          // The input has no seconds, so an unchanged time is not sent.
          issuedAt:
            issuedAt === toDateTimeInput(note.issuedAt)
              ? undefined
              : dayjs(issuedAt).toISOString(),
          issuePlace: issuePlace.trim(),
          issuedBy: issuedBy.trim(),
          receivedBy: receivedBy.trim(),
          note: text.trim(),
          removeTransferIds: before.filter(id => !after.includes(id)),
          addTransferIds: after.filter(id => !before.includes(id)),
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
    <Dialog open onClose={() => !saving && onClose()} fullWidth maxWidth="sm">
      <DialogTitle>
        {t('delivery_notes.edit_title', { number: note.number })}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <ErrorAlert message={error} />
          <Typography fontWeight={700}>
            {note.fromLocation.name} → {note.toLocation.name}
          </Typography>
          <Box>
            <Typography variant="subtitle2">
              {t('delivery_notes.items')}
            </Typography>
            <TransferList
              transfers={items}
              emptyText={t('delivery_notes.items_required')}
              actionLabel={t('delivery_notes.remove_item')}
              actionColor="error"
              disabled={saving}
              onAction={remove}
            />
            <Typography variant="caption" color="text.secondary">
              {t('delivery_notes.remove_hint')}
            </Typography>
          </Box>
          {available.length > 0 && (
            <Box>
              <Typography variant="subtitle2">
                {t('delivery_notes.available_items')}
              </Typography>
              <TransferList
                transfers={available}
                emptyText=""
                actionLabel={t('common.add')}
                actionColor="primary"
                disabled={saving}
                onAction={add}
              />
            </Box>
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
          />
          <TextField
            label={t('common.note')}
            multiline
            minRows={2}
            value={text}
            onChange={event => setText(event.target.value)}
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
          disabled={saving || items.length === 0}
        >
          {saving ? t('common.saving') : t('common.save_changes')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
