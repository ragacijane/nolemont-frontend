'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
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
import { CrudResource, nolemontApi } from '@/app/nolemont/api';
import {
  InventoryBrand,
  InventoryCategory,
  ToolCatalogConfig,
  ToolFilterOption,
  ToolTypeConfig,
} from '@/app/nolemont/types';
import {
  getToolOptionName,
  sortToolOptions,
} from '@/app/nolemont/utils/toolCatalog';

type Section = 'categories' | 'brands' | keyof ToolCatalogConfig;
type EditableRow = ToolFilterOption & { groupId?: string };

const SECTIONS: Section[] = [
  'categories',
  'brands',
  'groups',
  'types',
  'powerSources',
  'impactTypes',
];

const getResource = (section: Section) =>
  ({
    categories: nolemontApi.categories,
    brands: nolemontApi.brands,
    groups: nolemontApi.toolGroups,
    types: nolemontApi.toolTypes,
    impactTypes: nolemontApi.impactTypes,
    powerSources: nolemontApi.powerSources,
  })[section] as CrudResource<EditableRow>;

const emptyForm = (): EditableRow => ({
  id: '',
  code: '',
  name: '',
  description: '',
});

export default function CategoriesView() {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const canUpdate = can('PERM_CATALOG_UPDATE');
  const canDelete = can('PERM_CATALOG_DELETE');
  const [section, setSection] = useState<Section>('categories');
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [brands, setBrands] = useState<InventoryBrand[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EditableRow>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [categoryRows, brandRows, catalogConfig] = await Promise.all([
        nolemontApi.categories.list(),
        nolemontApi.brands.list(),
        nolemontApi.toolCatalogConfig.get(),
      ]);
      setCategories(categoryRows);
      setBrands(brandRows);
      setConfig(catalogConfig);
    } catch (loadError) {
      setError(describeLoadError(t('catalog.unavailable'), loadError));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const rows = useMemo<EditableRow[]>(() => {
    if (!config) return [];
    if (section === 'categories') return categories;
    if (section === 'brands') return brands;
    return sortToolOptions(config[section]) as EditableRow[];
  }, [brands, categories, config, section]);

  const deletion = useDeleteConfirmation<EditableRow>({
    onDelete: row => getResource(section).remove(row.id),
    onDeleted: async () => {
      toast.success(t('catalog.item_deleted'));
      await load();
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm(),
      groupId: section === 'types' ? config?.groups[0]?.id : undefined,
    });
    setDialogOpen(true);
    setError(null);
  };
  const openEdit = (row: EditableRow) => {
    setEditingId(row.id);
    setForm({ ...row });
    setDialogOpen(true);
    setError(null);
  };

  const save = async () => {
    const missingFields = [
      !form.code.trim() && t('common.code'),
      !form.name.trim() && t('common.name'),
      section === 'types' && !form.groupId && t('tools.tool_group'),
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
      const input = {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        ...(section === 'types' ? { groupId: form.groupId } : {}),
      };
      const resource = getResource(section);
      if (editingId) await resource.update(editingId, input);
      else await resource.create(input);
      toast.success(
        editingId ? t('catalog.item_updated') : t('catalog.item_created')
      );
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
        <Box>
          <Typography variant="h4" fontWeight={700}>
            {t('catalog.title')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {t('catalog.description')}
          </Typography>
        </Box>
        {error && !dialogOpen && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          alignItems="flex-start"
        >
          <Paper
            elevation={0}
            sx={{
              width: { xs: '100%', md: 240 },
              border: theme => `1px solid ${theme.palette.divider}`,
              borderRadius: 3,
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <List
              disablePadding
              sx={{ display: { xs: 'flex', md: 'block' }, overflowX: 'auto' }}
            >
              {SECTIONS.map(item => (
                <ListItemButton
                  key={item}
                  selected={section === item}
                  onClick={() => setSection(item)}
                  sx={{ minWidth: { xs: 180, md: 0 }, py: 1.5 }}
                >
                  <ListItemText primary={t(`catalog.sections.${item}.label`)} />
                </ListItemButton>
              ))}
            </List>
          </Paper>
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              minWidth: 0,
              border: theme => `1px solid ${theme.palette.divider}`,
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              spacing={2}
              sx={{ p: 2.5 }}
            >
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  {t(`catalog.sections.${section}.label`)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t(`catalog.sections.${section}.description`)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('catalog.code_hint')}
                </Typography>
              </Box>
              {can('PERM_CATALOG_CREATE') && (
                <Button
                  variant="contained"
                  startIcon={<AddRoundedIcon />}
                  onClick={openCreate}
                >
                  {t('common.add')}
                </Button>
              )}
            </Stack>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                        {t('common.code')}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                        {t('common.name')}
                      </TableCell>
                      {section === 'types' && (
                        <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                          {t('tools.tool_group')}
                        </TableCell>
                      )}
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                        {t('common.description')}
                      </TableCell>
                      {(canUpdate || canDelete) && <TableActionsHeadCell />}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map(row => (
                      <TableRow key={row.id} hover>
                        <TableCell>{row.code}</TableCell>
                        <TableCell>{row.name}</TableCell>
                        {section === 'types' && (
                          <TableCell>
                            {getToolOptionName(
                              config?.groups ?? [],
                              row.groupId ?? ''
                            )}
                          </TableCell>
                        )}
                        <TableCell>{row.description || '—'}</TableCell>
                        {(canUpdate || canDelete) && (
                          <TableActionsCell>
                            {canUpdate && (
                              <TableIconButton
                                label={t('common.edit')}
                                icon={EditOutlinedIcon}
                                onClick={() => openEdit(row)}
                              />
                            )}
                            {canDelete && (
                              <TableIconButton
                                label={t('common.delete')}
                                icon={DeleteOutlineRoundedIcon}
                                color="error"
                                onClick={() => deletion.request(row)}
                              />
                            )}
                          </TableActionsCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Stack>
      </Stack>
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? t('catalog.edit_item') : t('catalog.add_item')}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <ErrorAlert message={error} />
            <TextField
              label={t('common.code')}
              required
              value={form.code}
              disabled={Boolean(editingId)}
              onChange={event =>
                setForm(previous => ({ ...previous, code: event.target.value }))
              }
              helperText={
                editingId ? t('catalog.code_fixed') : t('catalog.code_example')
              }
            />
            <TextField
              label={t('common.name')}
              required
              value={form.name}
              onChange={event =>
                setForm(previous => ({ ...previous, name: event.target.value }))
              }
            />
            {section === 'types' && (
              <TextField
                select
                label={t('tools.tool_group')}
                required
                value={form.groupId ?? ''}
                onChange={event =>
                  setForm(previous => ({
                    ...previous,
                    groupId: event.target.value,
                  }))
                }
              >
                {config?.groups.map(group => (
                  <MenuItem key={group.id} value={group.id}>
                    {group.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
            <TextField
              label={t('common.description')}
              multiline
              minRows={3}
              value={form.description}
              onChange={event =>
                setForm(previous => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button color="inherit" onClick={() => setDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? t('common.saving') : t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDeleteDialog
        {...deletion.dialogProps}
        title={t('catalog.delete_title')}
        description={t('common.delete_item_question')}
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
