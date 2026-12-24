'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import { usePermissions } from '@/components/auth/usePermissions';
import { nolemontApi } from '@/app/nolemont/api';
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import EditDeliveryNoteDialog from '@/app/nolemont/components/EditDeliveryNoteDialog';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import {
  ArticleTransfer,
  DeliveryNote,
  getInventoryDisplayName,
} from '@/app/nolemont/types';
import { getTotalQuantity } from '@/app/nolemont/utils/deliveryNotes';
import { formatDate, formatDateTime } from '@/app/nolemont/utils/format';

const COLUMN_KEYS = [
  'common.date',
  'common.code',
  'tools.tool',
  'pieces.serial_numbers',
  'common.quantity',
  'transfers.created_by',
  'common.note',
];

/** Data and items of a delivery note; the document itself is in the preview. */
export default function DeliveryNoteDetailsView({
  noteId,
}: {
  noteId: string;
}) {
  const { t } = useTranslation();
  const canEdit = usePermissions().can('PERM_TRANSFER_CREATE');
  const [note, setNote] = useState<DeliveryNote | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const removal = useDeleteConfirmation<ArticleTransfer>({
    onDelete: async transfer =>
      setNote(
        await nolemontApi.deliveryNotes.update(noteId, {
          removeTransferIds: [transfer.id],
        })
      ),
    onDeleted: () => {
      toast.success(t('delivery_notes.item_removed'));
    },
  });

  useEffect(() => {
    nolemontApi.deliveryNotes
      .get(noteId)
      .then(setNote)
      .catch(loadError =>
        setError(
          loadError instanceof Error
            ? loadError.message
            : t('delivery_notes.unavailable')
        )
      );
  }, [noteId, t]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!note)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );

  const isLastItem = note.transfers.length === 1;

  return (
    <Box
      sx={{
        bgcolor: 'grey.50',
        minHeight: '100%',
        borderRadius: 3,
        p: { xs: 2, md: 4 },
      }}
    >
      <Stack spacing={3}>
        <Button
          color="inherit"
          component={NextLink}
          href="/delivery-notes"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('delivery_notes.back')}
        </Button>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {t('delivery_notes.note')} {note.number}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {note.fromLocation.name} → {note.toLocation.name}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            {canEdit && (
              <Button
                variant="outlined"
                startIcon={<EditOutlinedIcon />}
                onClick={() => setEditing(true)}
              >
                {t('common.edit')}
              </Button>
            )}
            <Button
              variant="contained"
              component={NextLink}
              href={`/delivery-notes/${note.id}/preview`}
              startIcon={<DescriptionOutlinedIcon />}
            >
              {t('delivery_notes.preview')}
            </Button>
          </Stack>
        </Stack>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            {t('common.basic_info')}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            {[
              [t('delivery_notes.issued_at'), formatDateTime(note.issuedAt)],
              [t('delivery_notes.issue_place'), note.issuePlace],
              [t('delivery_notes.issued_by'), note.issuedBy],
              [t('delivery_notes.received_by'), note.receivedBy],
              [t('common.note'), note.note],
            ].map(([label, value]) => (
              <Box key={label}>
                <Typography variant="caption" color="text.secondary">
                  {label}
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                  {value || '—'}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={700}>
              {t('delivery_notes.items')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('delivery_notes.total_pieces', {
                total: getTotalQuantity(note.transfers),
              })}
            </Typography>
          </Box>
          <TableContainer>
            <Table sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow>
                  {COLUMN_KEYS.map(key => (
                    <TableCell
                      key={key}
                      sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                    >
                      {t(key)}
                    </TableCell>
                  ))}
                  {canEdit && <TableActionsHeadCell />}
                </TableRow>
              </TableHead>
              <TableBody>
                {note.transfers.map(transfer => (
                  <TableRow key={transfer.id} hover>
                    <TableCell>{formatDate(transfer.date)}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {transfer.article.code}
                    </TableCell>
                    <TableCell>
                      <Link
                        component={NextLink}
                        href={`/tools/${transfer.article.id}`}
                        underline="hover"
                      >
                        {getInventoryDisplayName(transfer.article)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {transfer.serialNumbers.join(', ') || '—'}
                    </TableCell>
                    <TableCell>
                      {transfer.quantity} {transfer.article.unit}
                    </TableCell>
                    <TableCell>{transfer.createdBy}</TableCell>
                    <TableCell>{transfer.note || '—'}</TableCell>
                    {canEdit && (
                      <TableActionsCell>
                        <TableIconButton
                          label={
                            isLastItem
                              ? t('delivery_notes.items_required')
                              : t('delivery_notes.remove_from_note')
                          }
                          icon={RemoveCircleOutlineIcon}
                          color="error"
                          disabled={isLastItem}
                          onClick={() => removal.request(transfer)}
                        />
                      </TableActionsCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Stack>
      <ConfirmDeleteDialog
        {...removal.dialogProps}
        title={t('delivery_notes.remove_from_note')}
        entityName={
          removal.target ? getInventoryDisplayName(removal.target.article) : ''
        }
        entityMeta={
          removal.target
            ? [
                `${removal.target.quantity} ${removal.target.article.unit}`,
                ...removal.target.serialNumbers,
              ].join(', ')
            : undefined
        }
        description={t('delivery_notes.remove_hint')}
        confirmLabel={t('delivery_notes.remove_item')}
        reversible
      />
      <EditDeliveryNoteDialog
        note={editing ? note : null}
        onClose={() => setEditing(false)}
        onSaved={saved => {
          setNote(saved);
          setEditing(false);
          toast.success(t('delivery_notes.saved', { number: saved.number }));
        }}
      />
    </Box>
  );
}
