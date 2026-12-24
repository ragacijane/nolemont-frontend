'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PostAddRoundedIcon from '@mui/icons-material/PostAddRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  InputAdornment,
  Link,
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
import AddToDeliveryNoteDialog from '@/app/nolemont/components/AddToDeliveryNoteDialog';
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import CreateDeliveryNoteDialog from '@/app/nolemont/components/CreateDeliveryNoteDialog';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import TransferDialog from '@/app/nolemont/components/TransferDialog';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticleTransfer,
  DeliveryNote,
  getInventoryDisplayName,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';
import { formatDate } from '@/app/nolemont/utils/format';
import { useDebouncedValue } from '@/app/nolemont/utils/useDebouncedValue';

type NoteFilter = 'without' | 'with' | 'all';

const HAS_DELIVERY_NOTE: Record<NoteFilter, boolean | undefined> = {
  without: false,
  with: true,
  all: undefined,
};

const COLUMN_KEYS = [
  'common.date',
  'tools.tool',
  'pieces.serial_numbers',
  'common.from',
  'common.to',
  'common.quantity',
  'transfers.created_by',
  'common.note',
  'delivery_notes.note',
];

export default function TransfersView() {
  const { t } = useTranslation();
  const canCreate = usePermissions().can('PERM_TRANSFER_CREATE');
  const router = useRouter();
  const [transfers, setTransfers] = useState<ArticleTransfer[]>([]);
  const [articles, setArticles] = useState<InventoryItem[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [search, setSearch] = useState('');
  const [locationId, setLocationId] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  // By default, what still has to be dispatched.
  const [noteFilter, setNoteFilter] = useState<NoteFilter>('without');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [transferOpen, setTransferOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [addToNoteOpen, setAddToNoteOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const loadReferenceData = useCallback(async () => {
    const [articleRows, locationRows] = await Promise.all([
      nolemontApi.inventory.listAll(),
      nolemontApi.locations.list(),
    ]);
    setArticles(articleRows);
    setLocations(locationRows);
  }, []);

  useEffect(() => {
    loadReferenceData().catch(loadError =>
      setError(
        describeLoadError(t('transfers.reference_data_failed'), loadError)
      )
    );
  }, [loadReferenceData, t]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    nolemontApi.transfers
      .list({
        search: debouncedSearch,
        locationId,
        dateFrom,
        dateTo,
        hasDeliveryNote: HAS_DELIVERY_NOTE[noteFilter],
      })
      .then(rows => {
        if (!active) return;
        setTransfers(rows);
        // The selection never contains transfers that are no longer visible.
        setSelectedIds(previous =>
          previous.filter(id =>
            rows.some(row => row.id === id && !row.deliveryNote)
          )
        );
      })
      .catch(loadError => {
        if (active)
          setError(describeLoadError(t('transfers.unavailable'), loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dateFrom, dateTo, debouncedSearch, locationId, noteFilter, reloadKey, t]);

  const reload = () => setReloadKey(previous => previous + 1);
  const discard = useDeleteConfirmation<ArticleTransfer>({
    onDelete: transfer => nolemontApi.transfers.discard(transfer.id),
    onDeleted: async () => {
      toast.success(t('transfers.discarded'));
      reload();
      await loadReferenceData();
    },
  });
  const selectable = useMemo(
    () => transfers.filter(transfer => !transfer.deliveryNote),
    [transfers]
  );
  const selected = useMemo(
    () => selectable.filter(transfer => selectedIds.includes(transfer.id)),
    [selectable, selectedIds]
  );
  const allSelected =
    selectable.length > 0 && selected.length === selectable.length;

  const toggle = (id: string) =>
    setSelectedIds(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );

  const handleNoteSaved = (note: DeliveryNote, message: string) => {
    toast.success(message);
    const onNote = new Set(note.transfers.map(item => item.id));
    if (selected.every(transfer => onNote.has(transfer.id))) {
      router.push(`/delivery-notes/${note.id}`);
      return;
    }
    // Transfers of other sites stay selected for the next delivery note.
    setNoteOpen(false);
    setAddToNoteOpen(false);
    reload();
  };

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
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {t('transfers.title')}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {t('transfers.description')}
            </Typography>
          </Box>
          {canCreate && (
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{
                flexShrink: 0,
                '& .MuiButton-root': { whiteSpace: 'nowrap' },
              }}
            >
              <Button
                variant="outlined"
                startIcon={<DescriptionOutlinedIcon />}
                disabled={selected.length === 0}
                onClick={() => setNoteOpen(true)}
              >
                {t('delivery_notes.create')}
                {selected.length > 0 ? ` (${selected.length})` : ''}
              </Button>
              <Button
                variant="outlined"
                startIcon={<PostAddRoundedIcon />}
                disabled={selected.length === 0}
                onClick={() => setAddToNoteOpen(true)}
              >
                {t('delivery_notes.add_to_existing')}
              </Button>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => setTransferOpen(true)}
              >
                {t('transfers.new')}
              </Button>
            </Stack>
          )}
        </Stack>
        {error && <Alert severity="error">{error}</Alert>}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder={t('transfers.search_placeholder')}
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
              label={t('delivery_notes.note')}
              value={noteFilter}
              onChange={event =>
                setNoteFilter(event.target.value as NoteFilter)
              }
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="without">{t('transfers.without_note')}</MenuItem>
              <MenuItem value="with">{t('transfers.with_note')}</MenuItem>
              <MenuItem value="all">{t('transfers.all')}</MenuItem>
            </TextField>
            <TextField
              select
              label={t('common.site_or_warehouse')}
              value={locationId}
              onChange={event => setLocationId(event.target.value)}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="All">{t('common.all_places')}</MenuItem>
              {locations.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t('transfers.date_from')}
              type="date"
              InputLabelProps={{ shrink: true }}
              value={dateFrom}
              onChange={event => setDateFrom(event.target.value)}
              sx={{ minWidth: 150 }}
            />
            <TextField
              label={t('transfers.date_to')}
              type="date"
              InputLabelProps={{ shrink: true }}
              value={dateTo}
              onChange={event => setDateTo(event.target.value)}
              sx={{ minWidth: 150 }}
            />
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
              <Table sx={{ minWidth: 1000 }}>
                <TableHead>
                  <TableRow>
                    {canCreate && (
                      <TableCell padding="checkbox" sx={{ bgcolor: 'grey.50' }}>
                        <Checkbox
                          checked={allSelected}
                          indeterminate={selected.length > 0 && !allSelected}
                          disabled={selectable.length === 0}
                          inputProps={{
                            'aria-label': t(
                              'transfers.select_all_without_note'
                            ),
                          }}
                          onChange={(_event, checked) =>
                            setSelectedIds(
                              checked ? selectable.map(item => item.id) : []
                            )
                          }
                        />
                      </TableCell>
                    )}
                    {COLUMN_KEYS.map(key => (
                      <TableCell
                        key={key}
                        sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                      >
                        {t(key)}
                      </TableCell>
                    ))}
                    {canCreate && <TableActionsHeadCell />}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transfers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={COLUMN_KEYS.length + (canCreate ? 2 : 0)}
                        align="center"
                        sx={{ py: 8 }}
                      >
                        {noteFilter === 'without'
                          ? t('transfers.none_without_note')
                          : t('transfers.none')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    transfers.map(transfer => {
                      const name = getInventoryDisplayName(transfer.article);
                      return (
                        <TableRow
                          key={transfer.id}
                          hover
                          selected={selectedIds.includes(transfer.id)}
                        >
                          {canCreate && (
                            <TableCell padding="checkbox">
                              {!transfer.deliveryNote && (
                                <Checkbox
                                  checked={selectedIds.includes(transfer.id)}
                                  inputProps={{
                                    'aria-label': t('transfers.select', {
                                      name,
                                    }),
                                  }}
                                  onChange={() => toggle(transfer.id)}
                                />
                              )}
                            </TableCell>
                          )}
                          <TableCell>{formatDate(transfer.date)}</TableCell>
                          <TableCell>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {transfer.article.code}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {transfer.serialNumbers.join(', ') || '—'}
                          </TableCell>
                          <TableCell>{transfer.fromLocation.name}</TableCell>
                          <TableCell>{transfer.toLocation.name}</TableCell>
                          <TableCell>
                            {transfer.quantity} {transfer.article.unit}
                          </TableCell>
                          <TableCell>{transfer.createdBy}</TableCell>
                          <TableCell>{transfer.note || '—'}</TableCell>
                          <TableCell>
                            {transfer.deliveryNote ? (
                              <Link
                                component={NextLink}
                                href={`/delivery-notes/${transfer.deliveryNote.id}`}
                              >
                                {transfer.deliveryNote.number}
                              </Link>
                            ) : (
                              <Chip
                                size="small"
                                color="warning"
                                variant="outlined"
                                label={t('transfers.without_note')}
                              />
                            )}
                          </TableCell>
                          {canCreate && (
                            <TableActionsCell>
                              <TableIconButton
                                label={
                                  transfer.deliveryNote
                                    ? t('transfers.discard_on_note', {
                                        number: transfer.deliveryNote.number,
                                      })
                                    : t('transfers.discard')
                                }
                                icon={UndoRoundedIcon}
                                color="error"
                                disabled={Boolean(transfer.deliveryNote)}
                                onClick={() => discard.request(transfer)}
                              />
                            </TableActionsCell>
                          )}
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
      <TransferDialog
        open={transferOpen}
        articles={articles}
        locations={locations}
        onClose={() => setTransferOpen(false)}
        onCompleted={async () => {
          reload();
          await loadReferenceData();
        }}
      />
      <ConfirmDeleteDialog
        {...discard.dialogProps}
        title={t('transfers.discard')}
        entityName={
          discard.target ? getInventoryDisplayName(discard.target.article) : ''
        }
        entityMeta={
          discard.target
            ? [
                `${discard.target.quantity} ${discard.target.article.unit}`,
                ...discard.target.serialNumbers,
              ].join(', ')
            : undefined
        }
        description={t('transfers.discard_question', {
          from: discard.target?.fromLocation.name,
          to: discard.target?.toLocation.name,
        })}
        confirmLabel={t('transfers.discard_short')}
      />
      <CreateDeliveryNoteDialog
        open={noteOpen}
        transfers={selected}
        locations={locations}
        onClose={() => setNoteOpen(false)}
        onCreated={note =>
          handleNoteSaved(
            note,
            t('delivery_notes.created', { number: note.number })
          )
        }
      />
      <AddToDeliveryNoteDialog
        open={addToNoteOpen}
        transfers={selected}
        onClose={() => setAddToNoteOpen(false)}
        onAdded={note =>
          handleNoteSaved(
            note,
            t('delivery_notes.transfers_added', { number: note.number })
          )
        }
      />
    </Box>
  );
}
