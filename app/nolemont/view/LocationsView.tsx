'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOpenRoundedIcon from '@mui/icons-material/LockOpenRounded';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import CloseLocationDialog from '@/app/nolemont/components/CloseLocationDialog';
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import { nolemontApi } from '@/app/nolemont/api';
import { CENTRAL_WAREHOUSE_LOCATION_ID } from '@/app/nolemont/constants';
import {
  CreateInput,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';
import { formatDate } from '@/app/nolemont/utils/format';

type StateFilter = 'open' | 'closed' | 'all';

const emptyLocation: CreateInput<InventoryLocation> = {
  code: '',
  name: '',
  primaryContact: '',
  openedAt: '',
  address: '',
  closedAt: '',
};

export default function LocationsView() {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const canUpdate = can('PERM_LOCATION_UPDATE');
  const router = useRouter();
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [articles, setArticles] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<StateFilter>('open');
  const [closing, setClosing] = useState<InventoryLocation | null>(null);
  const [form, setForm] =
    useState<CreateInput<InventoryLocation>>(emptyLocation);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [locationRows, articleRows] = await Promise.all([
        nolemontApi.locations.list(),
        nolemontApi.inventory.listAll(),
      ]);
      setLocations(locationRows);
      setArticles(articleRows);
    } catch (loadError) {
      setError(describeLoadError(t('sites.unavailable'), loadError));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const result = new Map<string, number>();
    articles.forEach(article =>
      article.allocations.forEach(allocation =>
        result.set(
          allocation.locationId,
          (result.get(allocation.locationId) ?? 0) + allocation.quantity
        )
      )
    );
    return result;
  }, [articles]);
  const visible = locations.filter(
    location =>
      (stateFilter === 'all' ||
        Boolean(location.closedAt) === (stateFilter === 'closed')) &&
      `${location.code} ${location.name} ${location.primaryContact} ${location.address}`
        .toLocaleLowerCase('sr')
        .includes(search.trim().toLocaleLowerCase('sr'))
  );

  const reopen = async (location: InventoryLocation) => {
    setError(null);
    try {
      await nolemontApi.locations.reopen(location.id);
      toast.success(t('sites.reopened'));
      await load();
    } catch (reopenError) {
      toast.error(
        reopenError instanceof Error
          ? reopenError.message
          : t('sites.reopen_failed')
      );
    }
  };

  const deletion = useDeleteConfirmation<InventoryLocation>({
    onDelete: location => nolemontApi.locations.remove(location.id),
    onDeleted: async () => {
      toast.success(t('sites.deleted'));
      await load();
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyLocation);
    setDialogOpen(true);
    setError(null);
  };
  const openEdit = (location: InventoryLocation) => {
    const { id, ...input } = location;
    setEditingId(id);
    setForm(input);
    setDialogOpen(true);
    setError(null);
  };
  const save = async () => {
    const missingFields = [
      !form.code.trim() && t('common.code'),
      !form.name.trim() && t('common.name'),
    ].filter(Boolean);
    if (missingFields.length > 0) {
      setError(
        t('common.required_fields', { fields: missingFields.join(', ') })
      );
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingId) await nolemontApi.locations.update(editingId, form);
      else await nolemontApi.locations.create(form);
      toast.success(editingId ? t('common.changes_saved') : t('sites.created'));
      setDialogOpen(false);
      await load();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : t('common.save_failed')
      );
    } finally {
      setSaving(false);
    }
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
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {t('sites.title')}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {t('sites.description')}
            </Typography>
          </Box>
          {can('PERM_LOCATION_CREATE') && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={openCreate}
            >
              {t('sites.add')}
            </Button>
          )}
        </Stack>
        {error && !dialogOpen && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder={t('sites.search_placeholder')}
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
              label={t('common.status')}
              value={stateFilter}
              onChange={event =>
                setStateFilter(event.target.value as StateFilter)
              }
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="open">{t('sites.filter.open')}</MenuItem>
              <MenuItem value="closed">{t('sites.filter.closed')}</MenuItem>
              <MenuItem value="all">{t('sites.filter.all')}</MenuItem>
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
              <Table sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow>
                    {[
                      t('common.code'),
                      t('common.name'),
                      t('sites.tool_count'),
                      t('sites.opened_at'),
                      t('sites.contact'),
                      t('common.address'),
                      t('common.status'),
                    ].map(label => (
                      <TableCell
                        key={label}
                        sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                      >
                        {label}
                      </TableCell>
                    ))}
                    <TableActionsHeadCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visible.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                        {t('sites.empty')}
                      </TableCell>
                    </TableRow>
                  )}
                  {visible.map(location => (
                    <TableRow key={location.id} hover>
                      <TableCell>{location.code}</TableCell>
                      <TableCell>{location.name}</TableCell>
                      <TableCell>{counts.get(location.id) ?? 0}</TableCell>
                      <TableCell>{formatDate(location.openedAt)}</TableCell>
                      <TableCell>{location.primaryContact || '—'}</TableCell>
                      <TableCell>{location.address || '—'}</TableCell>
                      <TableCell>
                        {location.closedAt ? (
                          <Chip
                            size="small"
                            label={t('sites.closed_at', {
                              date: formatDate(location.closedAt),
                            })}
                          />
                        ) : (
                          <Chip
                            size="small"
                            color="success"
                            label={t('sites.active')}
                          />
                        )}
                      </TableCell>
                      <TableActionsCell>
                        <TableIconButton
                          label={t('common.view')}
                          icon={VisibilityOutlinedIcon}
                          onClick={() =>
                            router.push(`/locations/${location.id}`)
                          }
                        />
                        {canUpdate && (
                          <TableIconButton
                            label={t('common.edit')}
                            icon={EditOutlinedIcon}
                            onClick={() => openEdit(location)}
                          />
                        )}
                        {/* The central warehouse cannot be closed or deleted. */}
                        {location.id !== CENTRAL_WAREHOUSE_LOCATION_ID && (
                          <>
                            {canUpdate && location.closedAt && (
                              <TableIconButton
                                label={t('sites.reopen')}
                                icon={LockOpenRoundedIcon}
                                onClick={() => reopen(location)}
                              />
                            )}
                            {canUpdate && !location.closedAt && (
                              <TableIconButton
                                label={t('sites.close')}
                                icon={BlockRoundedIcon}
                                onClick={() => setClosing(location)}
                              />
                            )}
                            {can('PERM_LOCATION_DELETE') && (
                              <TableIconButton
                                label={t('common.delete')}
                                icon={DeleteOutlineRoundedIcon}
                                color="error"
                                onClick={() => deletion.request(location)}
                              />
                            )}
                          </>
                        )}
                      </TableActionsCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Stack>
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? t('sites.edit') : t('sites.add')}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <ErrorAlert message={error} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('common.code')}
                required
                value={form.code}
                onChange={event =>
                  setForm(previous => ({
                    ...previous,
                    code: event.target.value,
                  }))
                }
                fullWidth
              />
              <TextField
                label={t('common.name')}
                required
                value={form.name}
                onChange={event =>
                  setForm(previous => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                fullWidth
              />
            </Stack>
            <TextField
              label={t('common.address')}
              value={form.address}
              onChange={event =>
                setForm(previous => ({
                  ...previous,
                  address: event.target.value,
                }))
              }
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('sites.contact')}
                value={form.primaryContact}
                onChange={event =>
                  setForm(previous => ({
                    ...previous,
                    primaryContact: event.target.value,
                  }))
                }
                fullWidth
              />
              <TextField
                label={t('sites.opened_at')}
                type="date"
                InputLabelProps={{ shrink: true }}
                value={form.openedAt}
                onChange={event =>
                  setForm(previous => ({
                    ...previous,
                    openedAt: event.target.value,
                  }))
                }
                fullWidth
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button color="inherit" onClick={() => setDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button variant="contained" disabled={saving} onClick={save}>
            {saving ? t('common.saving') : t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
      <CloseLocationDialog
        location={closing}
        onClose={() => setClosing(null)}
        onClosed={async () => {
          toast.success(t('sites.closed'));
          setClosing(null);
          await load();
        }}
      />
      <ConfirmDeleteDialog
        {...deletion.dialogProps}
        title={t('sites.delete_title')}
        description={t('sites.delete_hint')}
        entityName={deletion.target?.name ?? ''}
        entityMeta={
          deletion.target
            ? t('common.code_value', { code: deletion.target.code })
            : undefined
        }
      />
    </Box>
  );
}
