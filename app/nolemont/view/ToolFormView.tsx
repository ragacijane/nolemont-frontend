'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticlePrefill,
  InventoryBrand,
  InventoryCategory,
  InventoryItem,
  InventoryLocation,
  ToolBrand,
  ToolCatalogConfig,
} from '@/app/nolemont/types';

interface ToolFormViewProps {
  mode: 'create' | 'edit';
  itemId?: string;
}

type BrandFilter = ToolBrand | 'Svi brendovi';

const emptyItem = (): InventoryItem => ({
  id: '',
  name: '',
  brand: '',
  modelNumber: '',
  catalogNumber: '',
  description: '',
  categoryId: '',
  allocations: [],
  powerSourceId: '',
  toolGroupId: '',
  toolTypeId: '',
  impactTypeId: '',
  purchaseDate: new Date().toISOString().slice(0, 10),
  vendor: '',
  invoiceNumber: '',
  serialNumber: '',
  status: 'Available',
});

export default function ToolFormView({ mode, itemId }: ToolFormViewProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';
  const [item, setItem] = useState<InventoryItem>(emptyItem);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [brands, setBrands] = useState<InventoryBrand[]>([]);
  const [prefills, setPrefills] = useState<ArticlePrefill[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('Svi brendovi');
  const [selectedPrefill, setSelectedPrefill] = useState<ArticlePrefill | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [
          categoryItems,
          locationItems,
          brandItems,
          prefillItems,
          catalogConfig,
          existingItem,
        ] = await Promise.all([
          nolemontApi.categories.list(),
          nolemontApi.locations.list(),
          nolemontApi.brands.list(),
          nolemontApi.prefills.list(),
          nolemontApi.toolCatalogConfig.get(),
          isEdit && itemId
            ? nolemontApi.inventory.get(itemId)
            : Promise.resolve(null),
        ]);
        if (!active) return;
        setCategories(categoryItems);
        setLocations(locationItems);
        setBrands(brandItems);
        setPrefills(prefillItems);
        setConfig(catalogConfig);

        if (isEdit) {
          if (!existingItem) {
            setError('Traženi artikal ne postoji.');
          } else {
            setItem(existingItem);
            setBrandFilter(
              brandItems.some(brand => brand.name === existingItem.brand)
                ? (existingItem.brand as string)
                : 'Svi brendovi'
            );
          }
        } else {
          setItem({
            ...emptyItem(),
            categoryId: categoryItems[0]?.id ?? '',
            allocations: locationItems[0]
              ? [{ locationId: locationItems[0].id, quantity: 1 }]
              : [],
          });
        }
      } catch {
        if (active) setError('Podaci za formu trenutno nisu dostupni.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isEdit, itemId]);

  const visiblePrefills = useMemo(
    () =>
      prefills.filter(
        prefill =>
          prefill.status === 'Aktivan' &&
          (brandFilter === 'Svi brendovi' || prefill.brand === brandFilter)
      ),
    [brandFilter, prefills]
  );
  const availableTypes =
    config?.types.filter(type => type.groupId === item.toolGroupId) ?? [];

  const setField = <K extends keyof InventoryItem>(
    key: K,
    value: InventoryItem[K]
  ) => setItem(previous => ({ ...previous, [key]: value }));

  const applyPrefill = (prefill: ArticlePrefill) => {
    setSelectedPrefill(prefill);
    setBrandFilter(prefill.brand);
    setItem(previous => ({
      ...previous,
      name: prefill.name,
      brand: prefill.brand,
      modelNumber: prefill.modelNumber,
      catalogNumber: prefill.catalogNumber,
      categoryId: prefill.categoryId,
      allocations: prefill.defaultLocationId
        ? [
            {
              locationId: prefill.defaultLocationId,
              quantity: previous.allocations[0]?.quantity ?? 1,
            },
          ]
        : previous.allocations,
      powerSourceId: prefill.powerSourceId,
      toolGroupId: prefill.toolGroupId,
      toolTypeId: prefill.toolTypeId,
      impactTypeId: prefill.impactTypeId,
      imagePath: prefill.imagePath,
      vendor: prefill.brand,
    }));
  };

  const handleSubmit = async () => {
    if (
      !item.id.trim() ||
      !item.name.trim() ||
      !item.categoryId ||
      item.allocations.length === 0
    ) {
      setError(
        'Identifikacioni broj, naziv, kategorija i lokacija su obavezni.'
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (isEdit && itemId) {
        await nolemontApi.inventory.update(itemId, item);
        toast.success('Artikal je uspešno izmenjen.');
      } else {
        await nolemontApi.inventory.create(item);
        toast.success('Artikal je dodat u evidenciju.');
      }
      router.push('/nolemont');
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Čuvanje artikla nije uspelo.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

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
          <Button
            color="inherit"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => router.push('/nolemont')}
            sx={{ mb: 1 }}
          >
            Nazad na artikle
          </Button>
          <Typography variant="h4" fontWeight={700}>
            {isEdit ? 'Izmeni artikal' : 'Dodaj artikal'}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {isEdit
              ? 'Identifikaciona polja su zaključana, a operativne podatke možete menjati.'
              : 'Izaberite prefill šablon ili unesite proizvoljan model.'}
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Stack spacing={2.5}>
            <TextField
              label="Identifikacioni broj"
              value={item.id}
              onChange={event => setField('id', event.target.value)}
              helperText={
                isEdit
                  ? 'Identifikacioni broj se ne menja.'
                  : 'Interna oznaka konkretnog komada, npr. NM-015'
              }
              InputProps={{ readOnly: isEdit }}
              required
              fullWidth
            />

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField
                select={!isEdit}
                label="Brend"
                value={isEdit ? (item.brand ?? '') : brandFilter}
                onChange={event => {
                  const brand = event.target.value as BrandFilter;
                  setBrandFilter(brand);
                  setField('brand', brand === 'Svi brendovi' ? '' : brand);
                  setSelectedPrefill(null);
                }}
                InputProps={{ readOnly: isEdit }}
                sx={{ minWidth: 210 }}
              >
                {!isEdit &&
                  ['Svi brendovi', ...brands.map(item => item.name)].map(
                    brand => (
                      <MenuItem key={brand} value={brand}>
                        {brand}
                      </MenuItem>
                    )
                  )}
              </TextField>

              {isEdit ? (
                <TextField
                  label="Model"
                  value={item.modelNumber ?? ''}
                  InputProps={{ readOnly: true }}
                  fullWidth
                />
              ) : (
                <Autocomplete<ArticlePrefill, false, false, true>
                  freeSolo
                  fullWidth
                  options={visiblePrefills}
                  value={selectedPrefill}
                  inputValue={item.modelNumber ?? ''}
                  getOptionLabel={option =>
                    typeof option === 'string'
                      ? option
                      : `${option.brand} ${option.modelNumber} — ${option.name}${option.catalogNumber ? ` (${option.catalogNumber})` : ''}`
                  }
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onInputChange={(_event, value, reason) => {
                    if (reason === 'input' || reason === 'clear') {
                      setSelectedPrefill(null);
                      setField('modelNumber', value);
                    }
                  }}
                  onChange={(_event, value) => {
                    if (typeof value === 'string')
                      setField('modelNumber', value);
                    else if (value) applyPrefill(value);
                  }}
                  renderOption={(props, option) => (
                    <Box
                      component="li"
                      {...props}
                      key={option.id}
                      sx={{ gap: 1.5 }}
                    >
                      <Avatar
                        variant="rounded"
                        src={option.imagePath}
                        sx={{ width: 48, height: 36 }}
                      />
                      <Box>
                        <Typography variant="subtitle2">
                          {option.brand} {option.modelNumber}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.name}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label="Model ili kataloški broj"
                      placeholder="Pretražite ili unesite svoju vrednost"
                      helperText="Pretraga radi po brendu, modelu, nazivu i kataloškom broju."
                    />
                  )}
                />
              )}
            </Stack>

            <TextField
              label="Kataloški broj / SKU"
              value={item.catalogNumber ?? ''}
              onChange={event => setField('catalogNumber', event.target.value)}
              InputProps={{ readOnly: isEdit }}
              helperText={
                isEdit
                  ? 'Kataloški broj je identifikacioni podatak modela.'
                  : 'Može ostati prazan kada unosite model ručno.'
              }
              fullWidth
            />

            <TextField
              label="Naziv artikla"
              value={item.name}
              onChange={event => setField('name', event.target.value)}
              required
              fullWidth
            />

            <TextField
              label="Opis"
              value={item.description ?? ''}
              onChange={event => setField('description', event.target.value)}
              helperText="Prikazuje se u brzom pregledu artikla u tabeli."
              multiline
              minRows={3}
              fullWidth
            />

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField
                select
                label="Poslovna kategorija"
                value={item.categoryId}
                onChange={event => setField('categoryId', event.target.value)}
                required
                fullWidth
              >
                {categories.map(category => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Lokacija"
                value={item.allocations[0]?.locationId ?? ''}
                onChange={event =>
                  setField('allocations', [
                    {
                      locationId: event.target.value,
                      quantity: item.allocations[0]?.quantity ?? 1,
                    },
                  ])
                }
                disabled={isEdit}
                helperText={isEdit ? 'Lokacija se menja kroz premeštaj.' : ''}
                required
                fullWidth
              >
                {locations.map(location => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField
                label="Količina"
                type="number"
                value={item.allocations.reduce(
                  (total, allocation) => total + allocation.quantity,
                  0
                )}
                onChange={event =>
                  setField('allocations', [
                    {
                      locationId: item.allocations[0]?.locationId ?? '',
                      quantity: Math.max(1, Number(event.target.value)),
                    },
                  ])
                }
                disabled={isEdit}
                helperText={
                  isEdit
                    ? 'Količina po lokacijama menja se kroz premeštaje.'
                    : ''
                }
                inputProps={{ min: 1 }}
                fullWidth
              />
              <TextField
                select
                label="Status"
                value={item.status}
                onChange={event =>
                  setField(
                    'status',
                    event.target.value as InventoryItem['status']
                  )
                }
                fullWidth
              >
                <MenuItem value="Available">Dostupno</MenuItem>
                <MenuItem value="In Use">U upotrebi</MenuItem>
                <MenuItem value="Maintenance">Na servisu</MenuItem>
                <MenuItem value="Reserved">Rezervisano</MenuItem>
              </TextField>
              <TextField
                label="Datum kupovine"
                type="date"
                value={item.purchaseDate}
                onChange={event => setField('purchaseDate', event.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Stack>

            {config && (
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                  <TextField
                    select
                    label="Izvor napajanja"
                    value={item.powerSourceId}
                    onChange={event =>
                      setField('powerSourceId', event.target.value)
                    }
                    fullWidth
                  >
                    <MenuItem value="">Nije određeno</MenuItem>
                    {config.powerSources.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Funkcionalna grupa"
                    value={item.toolGroupId}
                    onChange={event => {
                      setField('toolGroupId', event.target.value);
                      setField('toolTypeId', '');
                    }}
                    fullWidth
                  >
                    <MenuItem value="">Nije određeno</MenuItem>
                    {config.groups.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                  <TextField
                    select
                    label="Tip alata"
                    value={item.toolTypeId}
                    onChange={event =>
                      setField('toolTypeId', event.target.value)
                    }
                    fullWidth
                  >
                    <MenuItem value="">Nije određeno</MenuItem>
                    {availableTypes.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Režim udara"
                    value={item.impactTypeId}
                    onChange={event =>
                      setField('impactTypeId', event.target.value)
                    }
                    fullWidth
                  >
                    <MenuItem value="">Nije određeno</MenuItem>
                    {config.impactTypes.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
              </Stack>
            )}

            <TextField
              label="Serijski broj"
              value={item.serialNumber}
              onChange={event => setField('serialNumber', event.target.value)}
              helperText={
                selectedPrefill?.serialNumberHint ||
                'Unesite serijski broj sa konkretnog uređaja.'
              }
              fullWidth
            />

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField
                label="Prodavac"
                value={item.vendor}
                onChange={event => setField('vendor', event.target.value)}
                fullWidth
              />
              <TextField
                label="Broj računa"
                value={item.invoiceNumber}
                onChange={event =>
                  setField('invoiceNumber', event.target.value)
                }
                fullWidth
              />
            </Stack>

            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button
                color="inherit"
                onClick={() => router.push('/nolemont')}
                disabled={saving}
              >
                Otkaži
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving
                  ? 'Čuvanje...'
                  : isEdit
                    ? 'Sačuvaj izmene'
                    : 'Dodaj artikal'}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}
