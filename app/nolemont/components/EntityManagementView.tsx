'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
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
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import { CrudResource } from '@/app/nolemont/api';
import { CreateInput, EntityRecord, RecordStatus } from '@/app/nolemont/types';

type FormKey<T extends EntityRecord> = Extract<keyof CreateInput<T>, string>;

export interface EntityField<T extends EntityRecord> {
  key: FormKey<T>;
  label: string;
  required?: boolean;
  /** Required only when creating, e.g. a password. */
  requiredOnCreate?: boolean;
  helperText?: string;
  type?: 'text' | 'email' | 'password' | 'select' | 'multiline';
  options?:
    | readonly (string | { value: string; label: string })[]
    | ((
        form: CreateInput<T>
      ) => readonly (string | { value: string; label: string })[]);
}

export interface EntityColumn<T extends EntityRecord> {
  key: Extract<keyof T, string>;
  label: string;
  render?: (item: T) => React.ReactNode;
}

interface EntityManagementViewProps<T extends EntityRecord> {
  title: string;
  description: string;
  singularLabel: string;
  emptyMessage: string;
  initialValue: CreateInput<T>;
  fields: EntityField<T>[];
  columns: EntityColumn<T>[];
  resource: CrudResource<T>;
  /** Permission group, for example PERM_USER for PERM_USER_CREATE. */
  permissionGroup: 'PERM_USER' | 'PERM_CATALOG';
  searchText: (item: T) => string;
  filterContent?: React.ReactNode;
  filterItem?: (item: T) => boolean;
  showResultCount?: boolean;
  /** Record name in the delete confirmation; singularLabel by default. */
  getEntityName?: (item: T) => string;
}

export default function EntityManagementView<T extends EntityRecord>({
  title,
  description,
  singularLabel,
  emptyMessage,
  initialValue,
  fields,
  columns,
  resource,
  permissionGroup,
  searchText,
  filterContent,
  filterItem,
  showResultCount = false,
  getEntityName,
}: EntityManagementViewProps<T>) {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const canUpdate = can(`${permissionGroup}_UPDATE`);
  const canDelete = can(`${permissionGroup}_DELETE`);
  const lowerLabel = singularLabel.toLocaleLowerCase('sr');
  const [items, setItems] = useState<T[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CreateInput<T>>(initialValue);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await resource.list());
    } catch (loadError) {
      setError(describeLoadError(t('common.data_unavailable'), loadError));
    } finally {
      setLoading(false);
    }
  }, [resource, t]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const visibleItems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('sr');
    return items.filter(item => {
      const matchesCustomFilters = filterItem ? filterItem(item) : true;
      const matchesSearch = normalizedSearch
        ? searchText(item).toLocaleLowerCase('sr').includes(normalizedSearch)
        : true;
      return matchesCustomFilters && matchesSearch;
    });
  }, [filterItem, items, search, searchText]);

  const openCreateDialog = () => {
    setEditingId(null);
    setError(null);
    setForm({ ...initialValue });
    setDialogOpen(true);
  };

  const openEditDialog = (item: T) => {
    const { id, ...input } = item;
    setEditingId(id);
    setError(null);
    setForm(input as CreateInput<T>);
    setDialogOpen(true);
  };

  const isRequired = (field: EntityField<T>) =>
    Boolean(field.required || (field.requiredOnCreate && !editingId));

  const handleSave = async () => {
    const missingFields = fields.filter(
      field => isRequired(field) && !String(form[field.key] ?? '').trim()
    );
    if (missingFields.length > 0) {
      setError(
        t('common.required_fields', {
          fields: missingFields.map(field => field.label).join(', '),
        })
      );
      return;
    }

    const normalizedForm = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() : value,
      ])
    ) as CreateInput<T>;

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await resource.update(editingId, normalizedForm);
        toast.success(t('common.item_updated', { name: singularLabel }));
      } else {
        await resource.create(normalizedForm);
        toast.success(t('common.item_created', { name: singularLabel }));
      }
      setDialogOpen(false);
      await loadItems();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : t('common.save_failed')
      );
    } finally {
      setSaving(false);
    }
  };

  const deletion = useDeleteConfirmation<T>({
    onDelete: item => resource.remove(item.id),
    onDeleted: async () => {
      toast.success(t('common.item_deleted', { name: singularLabel }));
      await loadItems();
    },
  });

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
              {title}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          </Box>
          {can(`${permissionGroup}_CREATE`) && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={openCreateDialog}
              sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
            >
              {t('common.add')}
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
          <Stack spacing={2}>
            {filterContent}
            <TextField
              fullWidth
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t('common.search_title', {
                title: title.toLocaleLowerCase('sr'),
              })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            {showResultCount && (
              <Typography variant="body2" color="text.secondary">
                {t('common.shown_tools', {
                  shown: visibleItems.length,
                  total: items.length,
                })}
              </Typography>
            )}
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
              <Table>
                <TableHead>
                  <TableRow>
                    {columns.map(column => (
                      <TableCell
                        key={column.key}
                        sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                      >
                        {column.label}
                      </TableCell>
                    ))}
                    {(canUpdate || canDelete) && <TableActionsHeadCell />}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleItems.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={
                          columns.length + (canUpdate || canDelete ? 1 : 0)
                        }
                        align="center"
                        sx={{ py: 8 }}
                      >
                        {emptyMessage}
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleItems.map(item => (
                      <TableRow key={item.id} hover>
                        {columns.map(column => (
                          <TableCell key={column.key}>
                            {column.render
                              ? column.render(item)
                              : String(item[column.key] ?? '')}
                          </TableCell>
                        ))}
                        {(canUpdate || canDelete) && (
                          <TableActionsCell>
                            {canUpdate && (
                              <TableIconButton
                                label={t('common.edit')}
                                icon={EditOutlinedIcon}
                                onClick={() => openEditDialog(item)}
                              />
                            )}
                            {canDelete && (
                              <TableIconButton
                                label={t('common.delete')}
                                icon={DeleteOutlineRoundedIcon}
                                color="error"
                                onClick={() => deletion.request(item)}
                              />
                            )}
                          </TableActionsCell>
                        )}
                      </TableRow>
                    ))
                  )}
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
          {editingId
            ? t('common.edit_title', { name: lowerLabel })
            : t('common.add_title', { name: lowerLabel })}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <ErrorAlert message={error} />
            {fields.map(field => {
              const options =
                typeof field.options === 'function'
                  ? field.options(form)
                  : field.options;
              return (
                <TextField
                  key={field.key}
                  label={field.label}
                  required={isRequired(field)}
                  helperText={field.helperText}
                  autoComplete={
                    field.type === 'password' ? 'new-password' : undefined
                  }
                  type={
                    field.type === 'email' || field.type === 'password'
                      ? field.type
                      : 'text'
                  }
                  select={field.type === 'select'}
                  multiline={field.type === 'multiline'}
                  minRows={field.type === 'multiline' ? 3 : undefined}
                  value={String(form[field.key] ?? '')}
                  onChange={event =>
                    setForm(previous => ({
                      ...previous,
                      [field.key]: event.target.value,
                    }))
                  }
                  fullWidth
                >
                  {field.type === 'select' &&
                    options?.map(option => {
                      const value =
                        typeof option === 'string' ? option : option.value;
                      const label =
                        typeof option === 'string' ? option : option.label;
                      return (
                        <MenuItem key={value} value={value}>
                          {label}
                        </MenuItem>
                      );
                    })}
                </TextField>
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            color="inherit"
            onClick={() => setDialogOpen(false)}
            disabled={saving}
          >
            {t('common.cancel')}
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? t('common.saving') : t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDeleteDialog
        {...deletion.dialogProps}
        title={t('common.delete_title', { name: lowerLabel })}
        entityName={
          deletion.target
            ? (getEntityName?.(deletion.target) ?? singularLabel)
            : ''
        }
      />
    </Box>
  );
}

function RecordStatusChip({ status }: { status: RecordStatus }) {
  const { t } = useTranslation();
  return (
    <Chip
      size="small"
      label={status === 'ACTIVE' ? t('common.active') : t('common.inactive')}
      color={status === 'ACTIVE' ? 'success' : 'default'}
    />
  );
}

export const renderStatus = (status: RecordStatus) => (
  <RecordStatusChip status={status} />
);
