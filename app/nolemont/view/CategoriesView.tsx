'use client';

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
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import { nolemontApi } from '@/app/nolemont/api';
import {
  InventoryBrand,
  InventoryCategory,
  ToolCatalogConfig,
  ToolFilterOption,
  ToolTypeConfig,
} from '@/app/nolemont/types';
import {
  createStableToolOptionId,
  getToolOptionName,
  sortToolOptions,
} from '@/app/nolemont/data/toolCatalogConfiguration';

type Section = 'categories' | 'brands' | keyof ToolCatalogConfig;
type EditableRow = ToolFilterOption & { groupId?: string };

const sections: Array<{ id: Section; label: string; description: string }> = [
  {
    id: 'categories',
    label: 'Poslovne kategorije',
    description:
      'Šira poslovna podela celog inventara, na primer pogonski alati, merna ili zaštitna oprema.',
  },
  {
    id: 'brands',
    label: 'Brendovi',
    description: 'Proizvođači artikala, nezavisno od njihove namene i tipa.',
  },
  {
    id: 'groups',
    label: 'Funkcionalne grupe alata',
    description:
      'Osnovna namena alata, na primer bušenje, sečenje, brušenje ili pričvršćivanje.',
  },
  {
    id: 'types',
    label: 'Tipovi alata',
    description:
      'Konkretne vrste alata unutar funkcionalne grupe, na primer bušilica-odvijač.',
  },
  {
    id: 'powerSources',
    label: 'Izvori napajanja',
    description:
      'Tehnička osobina koja određuje da li je alat akumulatorski ili električni.',
  },
  {
    id: 'impactTypes',
    label: 'Režimi udara',
    description: 'Tehnička osobina koja opisuje udarni režim rada alata.',
  },
];

const emptyForm = (): EditableRow => ({
  id: '',
  code: '',
  name: '',
  description: '',
});

export default function CategoriesView() {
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
    } catch {
      setError('Kategorije trenutno nisu dostupne.');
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
    onDelete: row => nolemontApi.categories.remove(row.id),
    onDeleted: async () => {
      toast.success('Poslovna kategorija je obrisana.');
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
    if (!form.code.trim() || !form.name.trim()) {
      setError('Šifra i naziv su obavezni.');
      return;
    }
    if (section === 'types' && !form.groupId) {
      setError('Funkcionalna grupa je obavezna.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (section === 'categories' || section === 'brands') {
        const input = {
          code: form.code.trim().toUpperCase(),
          name: form.name.trim(),
          description: form.description.trim(),
        };
        // Poslovne kategorije i brendovi imaju sopstvene resurse.
        const resource =
          section === 'brands' ? nolemontApi.brands : nolemontApi.categories;
        if (editingId) await resource.update(editingId, input);
        else await resource.create(input);
      } else if (config) {
        const current = config[section] as EditableRow[];
        const id =
          editingId ??
          createStableToolOptionId(
            form.code,
            current.map(item => item.id)
          );
        const row: EditableRow = {
          id,
          code: form.code.trim().toUpperCase(),
          name: form.name.trim(),
          description: form.description.trim(),
          ...(section === 'types' ? { groupId: form.groupId } : {}),
        };
        const nextRows = editingId
          ? current.map(item => (item.id === editingId ? row : item))
          : [...current, row];
        await nolemontApi.toolCatalogConfig.save({
          ...config,
          [section]: nextRows,
        });
      }
      toast.success(editingId ? 'Stavka je izmenjena.' : 'Stavka je dodata.');
      setDialogOpen(false);
      await load();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Čuvanje nije uspelo.'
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
            Šifarnici artikala
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Poslovna podela i tehničke osobine vode se odvojeno kako bi svaki
            artikal imao jasan kontekst.
          </Typography>
        </Box>
        {error && (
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
              {sections.map(item => (
                <ListItemButton
                  key={item.id}
                  selected={section === item.id}
                  onClick={() => setSection(item.id)}
                  sx={{ minWidth: { xs: 180, md: 0 }, py: 1.5 }}
                >
                  <ListItemText primary={item.label} />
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
                  {sections.find(item => item.id === section)?.label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {sections.find(item => item.id === section)?.description}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Šifra ostaje stabilna nakon kreiranja; naziv i opis možete
                  menjati.
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={openCreate}
              >
                Dodaj
              </Button>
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
                        Šifra
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                        Naziv
                      </TableCell>
                      {section === 'types' && (
                        <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                          Funkcionalna grupa
                        </TableCell>
                      )}
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                        Opis
                      </TableCell>
                      <TableActionsHeadCell />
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
                        <TableActionsCell>
                          <TableIconButton
                            label="Izmeni"
                            icon={EditOutlinedIcon}
                            onClick={() => openEdit(row)}
                          />
                          {/* Brisanje postoji samo za poslovne kategorije. */}
                          {section === 'categories' && (
                            <TableIconButton
                              label="Obriši"
                              icon={DeleteOutlineRoundedIcon}
                              color="error"
                              onClick={() => deletion.request(row)}
                            />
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
      </Stack>
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? 'Izmeni stavku šifarnika' : 'Dodaj stavku šifarnika'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Šifra"
              required
              value={form.code}
              disabled={Boolean(editingId)}
              onChange={event =>
                setForm(previous => ({ ...previous, code: event.target.value }))
              }
              helperText={
                editingId
                  ? 'Šifra je stabilna i ne menja se.'
                  : 'Na primer: DRILL_DRIVER'
              }
            />
            <TextField
              label="Naziv"
              required
              value={form.name}
              onChange={event =>
                setForm(previous => ({ ...previous, name: event.target.value }))
              }
            />
            {section === 'types' && (
              <TextField
                select
                label="Funkcionalna grupa"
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
              label="Opis"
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
            Otkaži
          </Button>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? 'Čuvanje...' : 'Sačuvaj'}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDeleteDialog
        {...deletion.dialogProps}
        title="Obriši poslovnu kategoriju?"
        description="Da li ste sigurni da želite da obrišete ovu poslovnu kategoriju?"
        entityName={deletion.target?.name ?? ''}
        entityMeta={
          deletion.target ? `Šifra: ${deletion.target.code}` : undefined
        }
      />
    </Box>
  );
}
