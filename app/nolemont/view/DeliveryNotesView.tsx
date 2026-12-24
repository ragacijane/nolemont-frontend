'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import SearchIcon from '@mui/icons-material/Search';
import TableViewOutlinedIcon from '@mui/icons-material/TableViewOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import { usePermissions } from '@/components/auth/usePermissions';
import EditDeliveryNoteDialog from '@/app/nolemont/components/EditDeliveryNoteDialog';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { nolemontApi } from '@/app/nolemont/api';
import {
  DeliveryNote,
  getInventoryDisplayName,
  InventoryLocation,
} from '@/app/nolemont/types';
import {
  getDeliveryNoteRows,
  getTotalQuantity,
} from '@/app/nolemont/utils/deliveryNotes';
import { formatDateTime } from '@/app/nolemont/utils/format';
import { useDeliveryNoteDownload } from '@/app/nolemont/utils/useDeliveryNoteDownload';
import { useDebouncedValue } from '@/app/nolemont/utils/useDebouncedValue';

const COLUMN_KEYS = [
  'delivery_notes.columns.number',
  'delivery_notes.columns.issued',
  'common.from',
  'common.to',
  'tools.title',
  'delivery_notes.columns.pieces',
  'delivery_notes.columns.received_by',
];

export default function DeliveryNotesView() {
  const { t } = useTranslation();
  const router = useRouter();
  const [notes, setNotes] = useState<DeliveryNote[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [search, setSearch] = useState('');
  const [locationId, setLocationId] = useState('All');
  const [loading, setLoading] = useState(true);
  const [editedNote, setEditedNote] = useState<DeliveryNote | null>(null);
  const canEdit = usePermissions().can('PERM_TRANSFER_CREATE');
  const [error, setError] = useState<string | null>(null);
  const { download, downloadingId } = useDeliveryNoteDownload();
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    nolemontApi.locations
      .list()
      .then(setLocations)
      .catch(loadError =>
        setError(describeLoadError(t('sites.unavailable'), loadError))
      );
  }, [t]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    nolemontApi.deliveryNotes
      .list({ search: debouncedSearch, locationId })
      .then(rows => {
        if (active) setNotes(rows);
      })
      .catch(loadError => {
        if (active)
          setError(
            describeLoadError(t('delivery_notes.list_unavailable'), loadError)
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch, locationId, t]);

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
        <Box>
          <Typography variant="h4" fontWeight={700}>
            {t('delivery_notes.title')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {t('delivery_notes.description')}
          </Typography>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder={t('delivery_notes.search_placeholder')}
              value={search}
              onChange={event => setSearch(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label={t('common.site_or_warehouse')}
              value={locationId}
              onChange={event => setLocationId(event.target.value)}
              sx={{ minWidth: 220 }}
            >
              <MenuItem value="All">{t('common.all_places')}</MenuItem>
              {locations.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 960 }}>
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
                    <TableActionsHeadCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {notes.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={COLUMN_KEYS.length + 1}
                        align="center"
                        sx={{ py: 8 }}
                      >
                        {t('delivery_notes.empty')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    notes.map(note => {
                      const open = () =>
                        router.push(`/delivery-notes/${note.id}`);
                      return (
                        <TableRow
                          key={note.id}
                          hover
                          onClick={open}
                          sx={{ cursor: 'pointer', verticalAlign: 'top' }}
                        >
                          <TableCell sx={{ fontWeight: 700 }}>
                            {note.number}
                          </TableCell>
                          <TableCell>{formatDateTime(note.issuedAt)}</TableCell>
                          <TableCell>{note.fromLocation.name}</TableCell>
                          <TableCell>{note.toLocation.name}</TableCell>
                          <TableCell>
                            {getDeliveryNoteRows(note.transfers).map(row => (
                              <Box key={row.article.id} sx={{ mb: 0.5 }}>
                                <Typography variant="body2">
                                  {getInventoryDisplayName(row.article)} (
                                  {row.quantity} {row.article.unit})
                                </Typography>
                                {row.serialNumbers.length > 0 && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {t('pieces.serial_number_short')}{' '}
                                    {row.serialNumbers.join(', ')}
                                  </Typography>
                                )}
                              </Box>
                            ))}
                          </TableCell>
                          <TableCell>
                            {getTotalQuantity(note.transfers)}
                          </TableCell>
                          <TableCell>{note.receivedBy || '—'}</TableCell>
                          <TableActionsCell>
                            <TableIconButton
                              label={t('delivery_notes.view_and_print')}
                              icon={VisibilityOutlinedIcon}
                              onClick={() =>
                                router.push(
                                  `/delivery-notes/${note.id}/preview`
                                )
                              }
                            />
                            {canEdit && (
                              <TableIconButton
                                label={t('common.edit')}
                                icon={EditOutlinedIcon}
                                onClick={() => setEditedNote(note)}
                              />
                            )}
                            <TableIconButton
                              label={t('delivery_notes.download_pdf')}
                              icon={PictureAsPdfOutlinedIcon}
                              disabled={downloadingId !== null}
                              onClick={() => void download(note, 'pdf')}
                            />
                            <TableIconButton
                              label={t('delivery_notes.download_excel')}
                              icon={TableViewOutlinedIcon}
                              disabled={downloadingId !== null}
                              onClick={() => void download(note, 'excel')}
                            />
                          </TableActionsCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Stack>
      <EditDeliveryNoteDialog
        note={editedNote}
        onClose={() => setEditedNote(null)}
        onSaved={saved => {
          setNotes(previous =>
            previous.map(item => (item.id === saved.id ? saved : item))
          );
          setEditedNote(null);
          toast.success(t('delivery_notes.saved', { number: saved.number }));
        }}
      />
    </Box>
  );
}
