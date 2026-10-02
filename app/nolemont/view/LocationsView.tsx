'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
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
  CreateInput,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';

const emptyLocation: CreateInput<InventoryLocation> = {
  code: '',
  name: '',
  primaryContact: '',
  openedAt: '',
  address: '',
};

export default function LocationsView() {
  const router = useRouter();
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [articles, setArticles] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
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
    } catch {
      setError('Lokacije trenutno nisu dostupne.');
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
  const visible = locations.filter(location =>
    `${location.code} ${location.name} ${location.primaryContact} ${location.address}`
      .toLocaleLowerCase('sr')
      .includes(search.trim().toLocaleLowerCase('sr'))
  );

  const deletion = useDeleteConfirmation<InventoryLocation>({
    onDelete: location => nolemontApi.locations.remove(location.id),
    onDeleted: async () => {
      toast.success('Lokacija je obrisana.');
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
    if (!form.code.trim() || !form.name.trim()) {
      setError('Šifra i naziv lokacije su obavezni.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingId) await nolemontApi.locations.update(editingId, form);
      else await nolemontApi.locations.create(form);
      toast.success(
        editingId ? 'Lokacija je izmenjena.' : 'Lokacija je dodata.'
      );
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
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Lokacije
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Objekti i mesta na kojima se trenutno nalaze artikli.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={openCreate}
          >
            Dodaj lokaciju
          </Button>
        </Stack>
        {error && (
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
          <TextField
            fullWidth
            placeholder="Pretražite lokacije"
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
                      'Šifra',
                      'Naziv',
                      'Broj alata',
                      'Datum otvaranja',
                      'Glavna osoba',
                      'Adresa',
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
                  {visible.map(location => (
                    <TableRow key={location.id} hover>
                      <TableCell>{location.code}</TableCell>
                      <TableCell>{location.name}</TableCell>
                      <TableCell>{counts.get(location.id) ?? 0}</TableCell>
                      <TableCell>{location.openedAt || '—'}</TableCell>
                      <TableCell>{location.primaryContact || '—'}</TableCell>
                      <TableCell>{location.address || '—'}</TableCell>
                      <TableActionsCell>
                        <TableIconButton
                          label="Pregledaj"
                          icon={VisibilityOutlinedIcon}
                          onClick={() =>
                            router.push(`/nolemont/locations/${location.id}`)
                          }
                        />
                        <TableIconButton
                          label="Izmeni"
                          icon={EditOutlinedIcon}
                          onClick={() => openEdit(location)}
                        />
                        <TableIconButton
                          label="Obriši"
                          icon={DeleteOutlineRoundedIcon}
                          color="error"
                          onClick={() => deletion.request(location)}
                        />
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
          {editingId ? 'Izmeni lokaciju' : 'Dodaj lokaciju'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Šifra lokacije"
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
                label="Naziv lokacije"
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
              label="Adresa"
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
                label="Glavna osoba"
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
                label="Datum otvaranja"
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
            Otkaži
          </Button>
          <Button variant="contained" disabled={saving} onClick={save}>
            {saving ? 'Čuvanje...' : 'Sačuvaj'}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDeleteDialog
        {...deletion.dialogProps}
        title="Obriši lokaciju?"
        description="Da li ste sigurni da želite da obrišete ovu lokaciju?"
        entityName={deletion.target?.name ?? ''}
        entityMeta={
          deletion.target ? `Šifra: ${deletion.target.code}` : undefined
        }
      />
    </Box>
  );
}
