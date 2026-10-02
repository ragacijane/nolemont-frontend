'use client';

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
import { INVENTORY_STATUSES, STATUS_LABELS } from '@/app/nolemont/constants';
import {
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
  brands: string[];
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
          label="Pretraga artikala"
          value={filters.search}
          placeholder="Naziv, model, interna oznaka ili serijski broj"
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
          label="Brend"
          value={filters.brand}
          onChange={event => onChange('brand', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">Svi brendovi</MenuItem>
          {brands.map(item => (
            <MenuItem key={item} value={item}>
              {item}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Izvor napajanja"
          value={filters.powerSourceId}
          onChange={event => onChange('powerSourceId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">Sva napajanja</MenuItem>
          {config.powerSources.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Funkcionalna grupa"
          value={filters.toolGroupId}
          onChange={event => {
            onChange('toolGroupId', event.target.value);
            onChange('toolTypeId', 'All');
          }}
          sx={fieldSx}
        >
          <MenuItem value="All">Sve grupe</MenuItem>
          {config.groups.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Tip"
          disabled={filters.toolGroupId === 'All'}
          value={filters.toolTypeId}
          onChange={event => onChange('toolTypeId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">Svi tipovi</MenuItem>
          {types.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Režim udara"
          value={filters.impactTypeId}
          onChange={event => onChange('impactTypeId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">Sve vrste</MenuItem>
          {config.impactTypes.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Poslovna kategorija"
          value={filters.categoryId}
          onChange={event => onChange('categoryId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">Sve kategorije</MenuItem>
          {categories.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Lokacija"
          value={filters.locationId}
          onChange={event => onChange('locationId', event.target.value)}
          sx={fieldSx}
        >
          <MenuItem value="All">Sve lokacije</MenuItem>
          {locations.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Status"
          value={filters.status}
          onChange={event =>
            onChange('status', event.target.value as InventoryFilters['status'])
          }
          sx={fieldSx}
        >
          {INVENTORY_STATUSES.map(item => (
            <MenuItem key={item} value={item}>
              {item === 'All' ? 'Svi statusi' : STATUS_LABELS[item]}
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
          Resetuj filtere
        </Button>
      </Box>
    </Paper>
  );
}
