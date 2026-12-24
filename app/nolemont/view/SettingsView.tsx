'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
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
  ToolCatalogConfig,
} from '@/app/nolemont/types';
import {
  getToolOptionName,
  matchesToolCatalogFilters,
  sortToolOptions,
} from '@/app/nolemont/utils/toolCatalog';

const initialValue: CreateInput<ArticlePrefill> = {
  brandId: '',
  brand: '',
  name: '',
  modelNumber: '',
  catalogNumber: '',
  categoryId: '',
  powerSourceId: '',
  toolGroupId: '',
  toolTypeId: '',
  impactTypeId: '',
  serialNumberHint: '',
  imagePath: '',
  status: 'ACTIVE',
};

export default function SettingsView() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [brands, setBrands] = useState<InventoryBrand[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [brandFilter, setBrandFilter] = useState('All');
  const [powerFilter, setPowerFilter] = useState('All');
  const [groupFilter, setGroupFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [impactFilter, setImpactFilter] = useState('All');

  useEffect(() => {
    Promise.all([
      nolemontApi.categories.list(),
      nolemontApi.brands.list(),
      nolemontApi.toolCatalogConfig.get(),
    ])
      .then(([categoryItems, brandItems, catalogConfig]) => {
        setCategories(categoryItems);
        setBrands(brandItems);
        setConfig(catalogConfig);
      })
      .catch(loadError =>
        setError(describeLoadError(t('prefills.unavailable'), loadError))
      )
      .finally(() => setLoading(false));
  }, [t]);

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

  if (error) return <Alert severity="error">{error}</Alert>;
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
      key: 'brandId',
      label: t('tools.brand'),
      type: 'select',
      required: true,
      options: () => selectOptions(brands),
    },
    { key: 'name', label: t('tools.tool_name'), required: true },
    { key: 'modelNumber', label: t('prefills.model'), required: true },
    { key: 'catalogNumber', label: t('tools.catalog_number_sku') },
    {
      key: 'powerSourceId',
      label: t('tools.power_source'),
      type: 'select',
      required: true,
      options: () => selectOptions(config.powerSources),
    },
    {
      key: 'toolGroupId',
      label: t('tools.tool_group'),
      type: 'select',
      required: true,
      options: () => selectOptions(config.groups),
    },
    {
      key: 'toolTypeId',
      label: t('tools.tool_type'),
      type: 'select',
      required: true,
      options: form =>
        selectOptions(
          config.types.filter(type => type.groupId === form.toolGroupId)
        ),
    },
    {
      key: 'impactTypeId',
      label: t('tools.impact_type'),
      type: 'select',
      required: true,
      options: () => selectOptions(config.impactTypes),
    },
    {
      key: 'categoryId',
      label: t('tools.category'),
      type: 'select',
      required: true,
      options: categories.map(item => ({ value: item.id, label: item.name })),
    },
    { key: 'serialNumberHint', label: t('prefills.serial_hint') },
    { key: 'imagePath', label: t('prefills.image_path') },
    {
      key: 'status',
      label: t('common.status'),
      type: 'select',
      required: true,
      options: [
        { value: 'ACTIVE', label: t('common.active') },
        { value: 'INACTIVE', label: t('common.inactive') },
      ],
    },
  ];

  const columns: EntityColumn<ArticlePrefill>[] = [
    {
      key: 'imagePath',
      label: t('prefills.image'),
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
      label: t('tools.brand'),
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
      label: t('tools.tool'),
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
      label: t('tools.power_source'),
      render: item =>
        getToolOptionName(config.powerSources, item.powerSourceId),
    },
    {
      key: 'toolGroupId',
      label: t('tools.tool_group'),
      render: item => getToolOptionName(config.groups, item.toolGroupId),
    },
    {
      key: 'toolTypeId',
      label: t('tools.type'),
      render: item => getToolOptionName(config.types, item.toolTypeId),
    },
    {
      key: 'status',
      label: t('common.status'),
      render: item => renderStatus(item.status),
    },
  ];

  return (
    <Stack spacing={2}>
      <Box sx={{ px: { xs: 2, md: 4 }, pt: { xs: 2, md: 4 } }}>
        <Typography variant="body2" color="text.secondary">
          {t('prefills.hint')}
        </Typography>
      </Box>
      <EntityManagementView
        title={t('prefills.title')}
        description={t('prefills.description')}
        singularLabel={t('prefills.singular')}
        emptyMessage={t('prefills.empty')}
        initialValue={initialValue}
        fields={fields}
        columns={columns}
        resource={nolemontApi.prefills}
        permissionGroup="PERM_CATALOG"
        getEntityName={item => `${item.brand} ${item.modelNumber}`}
        filterContent={
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              select
              label={t('tools.brand')}
              value={brandFilter}
              onChange={event => setBrandFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">{t('common.all')}</MenuItem>
              {brands.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('tools.power_source')}
              value={powerFilter}
              onChange={event => setPowerFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">{t('common.all')}</MenuItem>
              {sortToolOptions(config.powerSources).map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('tools.tool_group')}
              value={groupFilter}
              onChange={event => {
                setGroupFilter(event.target.value);
                setTypeFilter('All');
              }}
              fullWidth
            >
              <MenuItem value="All">{t('tools.all_groups')}</MenuItem>
              {sortToolOptions(config.groups).map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('tools.tool_type')}
              value={typeFilter}
              disabled={groupFilter === 'All'}
              onChange={event => setTypeFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">{t('tools.all_types')}</MenuItem>
              {availableToolTypes.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('tools.impact_type')}
              value={impactFilter}
              onChange={event => setImpactFilter(event.target.value)}
              fullWidth
            >
              <MenuItem value="All">{t('common.all_kinds')}</MenuItem>
              {sortToolOptions(config.impactTypes).map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <Chip
              label={t('common.reset_filters')}
              onClick={resetFilters}
              variant="outlined"
              sx={{ height: 56, px: 1 }}
            />
          </Stack>
        }
        filterItem={item =>
          matchesToolCatalogFilters(item, {
            brandId: brandFilter,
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
