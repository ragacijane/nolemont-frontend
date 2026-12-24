'use client';

import { useTranslation } from 'react-i18next';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import {
  Box,
  Button,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
} from '@mui/material';
import {
  INVENTORY_STATUSES,
  STATUS_LABEL_KEYS,
} from '@/app/nolemont/constants';
import {
  InventoryBrand,
  InventoryCategory,
  InventoryFilters,
  InventoryLocation,
  ToolCatalogConfig,
} from '@/app/nolemont/types';

interface Props {
  filters: InventoryFilters;
  categories: InventoryCategory[];
  locations: InventoryLocation[];
  config: ToolCatalogConfig;
  brands: InventoryBrand[];
  onChange: <K extends keyof InventoryFilters>(
    key: K,
    value: InventoryFilters[K]
  ) => void;
  onReset: () => void;
}

export default function InventoryToolbar({
  filters,
  categories,
  locations,
  config,
  brands,
  onChange,
  onReset,
}: Props) {
  const { t } = useTranslation();
  const types =
    filters.toolGroupId === 'All'
      ? []
      : config.types.filter(item => item.groupId === filters.toolGroupId);
  const fieldSx = { minWidth: 0, width: '100%' };
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 2.5 },
        borderRadius: 3,
        border: theme => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 1.5,
          alignItems: 'stretch',
        }}
      >
        <TextField
          label={t('tools.search')}
          value={filters.search}
          placeholder={t('tools.search_placeholder')}
          onChange={event => onChange('search', event.target.value)}
          sx={{
            ...fieldSx,
            gridColumn: { xs: 'span 1', sm: 'span 2' },
          }}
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
          label={t('tools.brand')}
          value={filters.brandId}
          onChange={event => onChange('brandId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_brands')}</MenuItem>
          {brands.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.power_source')}
          value={filters.powerSourceId}
          onChange={event => onChange('powerSourceId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_power_sources')}</MenuItem>
          {config.powerSources.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.tool_group')}
          value={filters.toolGroupId}
          onChange={event => {
            onChange('toolGroupId', event.target.value);
            onChange('toolTypeId', 'All');
          }}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_groups')}</MenuItem>
          {config.groups.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.type')}
          disabled={filters.toolGroupId === 'All'}
          value={filters.toolTypeId}
          onChange={event => onChange('toolTypeId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_types')}</MenuItem>
          {types.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.impact_type')}
          value={filters.impactTypeId}
          onChange={event => onChange('impactTypeId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_impact_types')}</MenuItem>
          {config.impactTypes.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.category')}
          value={filters.categoryId}
          onChange={event => onChange('categoryId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_categories')}</MenuItem>
          {categories.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('common.site_or_warehouse')}
          value={filters.locationId}
          onChange={event => onChange('locationId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">{t('common.all_places')}</MenuItem>
          {locations.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('common.status')}
          value={filters.status}
          onChange={event =>
            onChange('status', event.target.value as InventoryFilters['status'])
          }
          sx={fieldSx}
        >
          <MenuItem value="All">{t('tools.all_statuses')}</MenuItem>
          {INVENTORY_STATUSES.map(item => (
            <MenuItem key={item} value={item}>
              {t(STATUS_LABEL_KEYS[item])}
            </MenuItem>
          ))}
        </TextField>
        <Button
          color="inherit"
          variant="outlined"
          startIcon={<RestartAltRoundedIcon />}
          onClick={onReset}
          sx={{
            minHeight: 48,
            gridColumn: { xs: 'span 1', sm: 'span 2' },
          }}
        >
          {t('common.reset_filters')}
        </Button>
      </Box>
    </Paper>
  );
}
