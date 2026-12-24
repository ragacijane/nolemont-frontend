'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import TableViewOutlinedIcon from '@mui/icons-material/TableViewOutlined';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import { DeliveryNote, getInventoryDisplayName } from '@/app/nolemont/types';
import {
  getDocumentRows,
  getTotalQuantity,
} from '@/app/nolemont/utils/deliveryNotes';
import { formatDateTime } from '@/app/nolemont/utils/format';
import { useDeliveryNoteDownload } from '@/app/nolemont/utils/useDeliveryNoteDownload';

const Field = ({ label, value }: { label: string; value: string }) => (
  <Box>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography fontWeight={600}>{value || '—'}</Typography>
  </Box>
);

const Signature = ({ title, name }: { title: string; name: string }) => {
  const { t } = useTranslation();
  return (
    <Box sx={{ breakInside: 'avoid' }}>
      <Typography variant="body2" fontWeight={700}>
        {title}
      </Typography>
      <Box sx={{ borderBottom: '1px solid', height: 36, pt: 1.5 }}>{name}</Box>
      <Typography variant="caption">
        {t('delivery_notes.document.full_name')}
      </Typography>
      <Box sx={{ borderBottom: '1px solid', height: 48 }} />
      <Typography variant="caption">
        {t('delivery_notes.document.signature')}
      </Typography>
    </Box>
  );
};

/** Delivery note laid out like the paper form, ready to print on A4. */
export default function DeliveryNotePreviewView({
  noteId,
}: {
  noteId: string;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const [note, setNote] = useState<DeliveryNote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { download, downloadingId } = useDeliveryNoteDownload();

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

  const rows = getDocumentRows(note.transfers);

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={1}
        sx={{ displayPrint: 'none' }}
      >
        <Button
          color="inherit"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => router.push(`/delivery-notes/${note.id}`)}
        >
          {t('delivery_notes.back_to_note')}
        </Button>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            startIcon={<PictureAsPdfOutlinedIcon />}
            disabled={downloadingId !== null}
            onClick={() => void download(note, 'pdf')}
          >
            {t('delivery_notes.download_pdf')}
          </Button>
          <Button
            variant="outlined"
            startIcon={<TableViewOutlinedIcon />}
            disabled={downloadingId !== null}
            onClick={() => void download(note, 'excel')}
          >
            {t('delivery_notes.download_excel')}
          </Button>
          <Button
            variant="contained"
            startIcon={<PrintOutlinedIcon />}
            onClick={() => window.print()}
          >
            {t('delivery_notes.print')}
          </Button>
        </Stack>
      </Stack>
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 960,
          alignSelf: 'center',
          p: { xs: 2, md: 5 },
          border: theme => `1px solid ${theme.palette.divider}`,
          borderRadius: 3,
          '@media print': { border: 0, p: 0, maxWidth: 'none' },
        }}
      >
        <Stack spacing={3}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            spacing={2}
            sx={{ '@media print': { flexDirection: 'row' } }}
          >
            <Typography variant="h5" component="h1" fontWeight={700}>
              {t('delivery_notes.document.title')} {note.number}
            </Typography>
            <Box>
              <Typography variant="body2">
                {t('delivery_notes.issued_at_label')}{' '}
                {formatDateTime(note.issuedAt)}
              </Typography>
              <Typography variant="body2">
                {t('delivery_notes.issue_place_label')} {note.issuePlace || '—'}
              </Typography>
            </Box>
          </Stack>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
              '@media print': { gridTemplateColumns: '1fr 1fr' },
            }}
          >
            <Stack spacing={1}>
              <Field
                label={t('delivery_notes.document.from')}
                value={note.fromLocation.name}
              />
              {note.fromLocation.address && (
                <Field
                  label={t('common.address')}
                  value={note.fromLocation.address}
                />
              )}
            </Stack>
            <Stack spacing={1}>
              <Field
                label={t('delivery_notes.document.to')}
                value={note.toLocation.name}
              />
              {note.toLocation.address && (
                <Field
                  label={t('common.address')}
                  value={note.toLocation.address}
                />
              )}
            </Stack>
          </Box>
          <Box sx={{ overflowX: 'auto' }}>
            <Table
              size="small"
              sx={{
                '& th, & td': {
                  border: theme => `1px solid ${theme.palette.grey[400]}`,
                },
                '& tr': { breakInside: 'avoid' },
              }}
            >
              <TableHead>
                <TableRow>
                  {[
                    t('delivery_notes.document.row_number'),
                    t('common.code'),
                    t('delivery_notes.document.tool'),
                    t('delivery_notes.document.unit'),
                    t('common.quantity'),
                    t('common.note'),
                  ].map(label => (
                    <TableCell
                      key={label}
                      sx={{ fontWeight: 700, bgcolor: 'grey.100' }}
                    >
                      {label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, index) => (
                  <TableRow
                    key={`${row.article.id}:${row.serialNumbers[0] ?? ''}`}
                  >
                    <TableCell>{index + 1}.</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {row.article.code}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {getInventoryDisplayName(row.article)}
                      </Typography>
                      {getInventoryDisplayName(row.article) !==
                        row.article.name && (
                        <Typography variant="body2">
                          {row.article.name}
                        </Typography>
                      )}
                      {row.serialNumbers.length > 0 && (
                        <Typography variant="body2">
                          {t('pieces.serial_number_short')}{' '}
                          {row.serialNumbers.join(', ')}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{row.article.unit}</TableCell>
                    <TableCell align="right">{row.quantity}</TableCell>
                    <TableCell>{row.note}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={4} align="right" sx={{ fontWeight: 700 }}>
                    {t('delivery_notes.document.total')}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {getTotalQuantity(note.transfers)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </Box>
          <Box>
            {note.note && (
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {note.note}
              </Typography>
            )}
            <Typography variant="body2">
              {t('common.note_label')}{' '}
              {t('delivery_notes.document.receipt_note')}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: { xs: 3, sm: 8 },
              pt: 2,
            }}
          >
            <Signature
              title={t('delivery_notes.document.issued_by')}
              name={note.issuedBy}
            />
            <Signature
              title={t('delivery_notes.document.received_by')}
              name={note.receivedBy}
            />
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}
