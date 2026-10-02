'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import EntityManagementView, {
  EntityColumn,
  EntityField,
  renderStatus,
} from '@/app/nolemont/components/EntityManagementView';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticlePrefill,
  CreateInput,
  InventoryBrand,
  InventoryCategory,
  InventoryLocation,
  ToolBrand,
  ToolCatalogConfig,
} from '@/app/nolemont/types';
import { matchesToolCatalogFilters } from '@/app/nolemont/data/toolCatalogFilters';
import {
  getToolOptionName,
  sortToolOptions,
} from '@/app/nolemont/data/toolCatalogConfiguration';

const initialValue: CreateInput<ArticlePrefill> = {
  brand: 'Makita',
  name: '',
  modelNumber: '',
  catalogNumber: '',
  categoryId: '',
  defaultLocationId: '',
  powerSourceId: 'battery',
  toolGroupId: 'drilling-fastening',
  toolTypeId: 'drill',
  impactTypeId: 'no-impact',
  serialNumberHint: '',
  imagePath: '',
  status: 'Aktivan',
};

export default function SettingsView() {
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [brands, setBrands] = useState<InventoryBrand[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [brandFilter, setBrandFilter] = useState<ToolBrand | 'All'>('All');
  const [powerFilter, setPowerFilter] = useState('All');
  const [groupFilter, setGroupFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [impactFilter, setImpactFilter] = useState('All');

  useEffect(() => {
    Promise.all([
      nolemontApi.categories.list(),
      nolemontApi.locations.list(),
      nolemontApi.brands.list(),
      nolemontApi.toolCatalogConfig.get(),
    ]).then(([categoryItems, locationItems, brandItems, catalogConfig]) => {
      setCategories(categoryItems);
      setLocations(locationItems);
      setBrands(brandItems);
      setConfig(catalogConfig);
      setLoading(false);
    });
  }, []);

  const availableToolTypes = useMemo(
    () =>
      config && groupFilter !== 'All'
        ? sortToolOptions(
            config.types.filter(type => type.groupId === groupFilter)
          )
        : [],
    [config, groupFilter]
  );

  const resetFilters = () => {
    setBrandFilter('All');
    setPowerFilter('All');
    setGroupFilter('All');
    setTypeFilter('All');
    setImpactFilter('All');
  };

  if (loading || !config)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );

  const selectOptions = <
    T extends { id: string; name: string; code: string; description: string },
  >(
    options: T[]
  ) =>
    sortToolOptions(options).map(item => ({
      value: item.id,
      label: item.name,
    }));

  const fields: EntityField<ArticlePrefill>[] = [
    {
      key: 'brand',
      label: 'Brend',
      type: 'select',
      required: true,
      options: brands.map(item => item.name),
    },
    { key: 'name', label: 'Naziv artikla', required: true },
    { key: 'modelNumber', label: 'Oznaka modela', required: true },
    { key: 'catalogNumber', label: 'Kataloški broj / SKU' },
    {
      key: 'powerSourceId',
      label: 'Izvor napajanja',
      type: 'select',
      required: true,
      options: () => selectOptions(config.powerSources),
    },
    {
      key: 'toolGroupId',
      label: 'Funkcionalna grupa',
      type: 'select',
      required: true,
      options: () => selectOptions(config.groups),
    },
    {
      key: 'toolTypeId',
      label: 'Tip alata',
      type: 'select',
      required: true,
      options: form =>
        selectOptions(
          config.types.filter(type => type.groupId === form.toolGroupId)
        ),
    },
    {
      key: 'impactTypeId',
      label: 'Režim udara',
      type: 'select',
      required: true,
      options: () => selectOptions(config.impactTypes),
    },
    {
      key: 'categoryId',
      label: 'Poslovna kategorija',
      type: 'select',
      required: true,
      options: categories.map(item => ({ value: item.id, label: item.name })),
    },
    {
      key: 'defaultLocationId',
      label: 'Podrazumevana lokacija',
      type: 'select',
      options: [
        { value: '', label: 'Bez podrazumevane lokacije' },
        ...locations.map(item => ({
          value: item.id,
          label: item.name,
        })),
      ],
    },
    { key: 'serialNumberHint', label: 'Format / pomoć za serijski broj' },
    { key: 'imagePath', label: 'Putanja mini slike', required: true },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      required: true,
      options: ['Aktivan', 'Neaktivan'],
    },
  ];

  const columns: EntityColumn<ArticlePrefill>[] = [
    {
      key: 'imagePath',
      label: 'Slika',
      render: item => (
        <Avatar
          variant="rounded"
          src={item.imagePath}
          alt={`${item.brand} ${item.modelNumber}`}
          sx={{ width: 56, height: 56, bgcolor: 'grey.100' }}
        >
          {item.brand[0]}
        </Avatar>
      ),
    },
    {
      key: 'brand',
      label: 'Brend',
      render: item => (
        <Chip
          size="small"
          label={item.brand}
          color={
            item.brand === 'Makita'
              ? 'primary'
              : item.brand === 'Hilti'
                ? 'error'
                : 'default'
          }
          variant="outlined"
        />
      ),
    },
    {
      key: 'name',
      label: 'Artikal',
      render: item => (
        <Box>
          <Typography variant="subtitle2" fontWeight={700}>
            {item.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {item.modelNumber}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'powerSourceId',
      label: 'Izvor napajanja',
      render: item =>
        getToolOptionName(config.powerSources, item.powerSourceId),
    },
    {
      key: 'toolGroupId',
      label: 'Funkcionalna grupa',
      render: item => getToolOptionName(config.groups, item.toolGroupId),
    },
    {
      key: 'toolTypeId',
      label: 'Tip',
      render: item => getToolOptionName(config.types, item.toolTypeId),
    },
    {
      key: 'status',
      label: 'Status',
      render: item => renderStatus(item.status),
    },
  ];

  return (
    <Stack spacing={2}>
      <Box sx={{ px: { xs: 2, md: 4 }, pt: { xs: 2, md: 4 } }}>
        <Typography variant="body2" color="text.secondary">
          Prefill čuva model i kataloški broj. Serijski ili evidencioni broj se
          unosi u zapis artikla.
        </Typography>
      </Box>
      <EntityManagementView
        title="Podešavanja artikala"
        description="Prefill šabloni za brendirane akumulatorske i električne alate."
        singularLabel="Prefill šablon"
        emptyMessage="Nema alata koji odgovaraju izabranim filterima."
        initialValue={{ ...initialValue, brand: brands[0]?.name ?? '' }}
        fields={fields}
        columns={columns}
        resource={nolemontApi.prefills}
        getEntityName={item => `${item.brand} ${item.modelNumber}`}
        filterContent={
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              select
              label="Brend"
              value={brandFilter}
              onChange={event =>
                setBrandFilter(event.target.value as ToolBrand | 'All')
              }
              fullWidth
            >
              <MenuItem value="All">Svi</MenuItem>
              {brands.map(item => (
                <MenuItem key={item.id} value={item.name}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Izvor napajanja"
              value={powerFilter}
              onChange={event => setPowerFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">Svi</MenuItem>
              {sortToolOptions(config.powerSources).map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Funkcionalna grupa"
              value={groupFilter}
              onChange={event => {
                setGroupFilter(event.target.value);
                setTypeFilter('All');
              }}
              fullWidth
            >
              <MenuItem value="All">Sve grupe</MenuItem>
              {sortToolOptions(config.groups).map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Tip alata"
              value={typeFilter}
              disabled={groupFilter === 'All'}
              onChange={event => setTypeFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">Svi tipovi</MenuItem>
              {availableToolTypes.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Režim udara"
              value={impactFilter}
              onChange={event => setImpactFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">Sve</MenuItem>
              {sortToolOptions(config.impactTypes).map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <Chip
              label="Resetuj filtere"
              onClick={resetFilters}
              variant="outlined"
              sx={{ height: 56, px: 1 }}
            />
          </Stack>
        }
        filterItem={item =>
          matchesToolCatalogFilters(item, {
            brand: brandFilter,
            powerSourceId: powerFilter,
            toolGroupId: groupFilter,
            toolTypeId: typeFilter,
            impactTypeId: impactFilter,
          })
        }
        showResultCount
        searchText={item =>
          `${item.brand} ${item.name} ${item.modelNumber} ${item.catalogNumber} ${getToolOptionName(config.powerSources, item.powerSourceId)} ${getToolOptionName(config.groups, item.toolGroupId)} ${getToolOptionName(config.types, item.toolTypeId)} ${getToolOptionName(config.impactTypes, item.impactTypeId)}`
        }
      />
    </Stack>
  );
}
