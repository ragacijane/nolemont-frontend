'use client';

import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import SearchIcon from '@mui/icons-material/Search';
import {
  Badge,
  Button,
  Divider,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Popover,
  Paper,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  CATEGORY_LABELS,
  INVENTORY_STATUSES,
  SORT_LABELS,
  SORT_OPTIONS,
  STATUS_LABELS,
  TOOL_TYPES,
  WAREHOUSE_OPTIONS,
} from '@/app/nolemont/constants';
import { InventoryFilters } from '@/app/nolemont/types/inventory';
import { MouseEvent, useMemo, useState } from 'react';

interface InventoryToolbarProps {
  filters: InventoryFilters;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: InventoryFilters['category']) => void;
  onStatusChange: (value: InventoryFilters['status']) => void;
  onWarehouseChange: (value: InventoryFilters['warehouse']) => void;
  onSortChange: (value: InventoryFilters['sortBy']) => void;
  onResetFilters: () => void;
}

export default function InventoryToolbar({
  filters,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onWarehouseChange,
  onSortChange,
  onResetFilters,
}: InventoryToolbarProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [draftFilters, setDraftFilters] = useState({
    category: filters.category,
    status: filters.status,
    warehouse: filters.warehouse,
    sortBy: filters.sortBy,
  });

  const handleCategoryChange = (
    event: SelectChangeEvent<InventoryFilters['category']>
  ) => {
    setDraftFilters(prev => ({
      ...prev,
      category: event.target.value as InventoryFilters['category'],
    }));
  };

  const handleStatusChange = (
    event: SelectChangeEvent<InventoryFilters['status']>
  ) => {
    setDraftFilters(prev => ({
      ...prev,
      status: event.target.value as InventoryFilters['status'],
    }));
  };

  const handleWarehouseChange = (
    event: SelectChangeEvent<InventoryFilters['warehouse']>
  ) => {
    setDraftFilters(prev => ({
      ...prev,
      warehouse: event.target.value as InventoryFilters['warehouse'],
    }));
  };

  const handleSortChange = (
    event: SelectChangeEvent<InventoryFilters['sortBy']>
  ) => {
    setDraftFilters(prev => ({
      ...prev,
      sortBy: event.target.value as InventoryFilters['sortBy'],
    }));
  };

  const activeFiltersCount = useMemo(() => {
    return [
      filters.category !== 'All',
      filters.status !== 'All',
      filters.warehouse !== 'All',
      filters.sortBy !== 'purchaseDateDesc',
    ].filter(Boolean).length;
  }, [filters.category, filters.sortBy, filters.status, filters.warehouse]);

  const isOpen = Boolean(anchorEl);

  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setDraftFilters({
      category: filters.category,
      status: filters.status,
      warehouse: filters.warehouse,
      sortBy: filters.sortBy,
    });
    setAnchorEl(event.currentTarget);
  };

  const handleApply = () => {
    onCategoryChange(draftFilters.category);
    onStatusChange(draftFilters.status);
    onWarehouseChange(draftFilters.warehouse);
    onSortChange(draftFilters.sortBy);
    setAnchorEl(null);
  };

  const handleReset = () => {
    const resetValues = {
      category: 'All' as const,
      status: 'All' as const,
      warehouse: 'All' as const,
      sortBy: 'purchaseDateDesc' as const,
    };

    setDraftFilters(resetValues);
    onResetFilters();
    setAnchorEl(null);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 3,
        border: theme => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        justifyContent="space-between"
      >
        <TextField
          fullWidth
          value={filters.search}
          label="Pretraga alata"
          placeholder="Unesite naziv alata"
          onChange={event => onSearchChange(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <div>
          <Badge badgeContent={activeFiltersCount} color="primary">
            <Button
              variant="outlined"
              startIcon={<FilterListRoundedIcon />}
              onClick={handleOpen}
              sx={{ minWidth: 140, height: '100%' }}
            >
              Filteri
            </Button>
          </Badge>
        </div>
      </Stack>

      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: 1,
            p: 2,
            width: 320,
            borderRadius: 3,
          },
        }}
      >
        <Stack spacing={2}>
          <Typography variant="subtitle1" fontWeight={700}>
            Filteri i sortiranje
          </Typography>

          <FormControl fullWidth>
            <InputLabel id="inventory-category-label">Kategorija</InputLabel>
            <Select
              labelId="inventory-category-label"
              value={draftFilters.category}
              label="Kategorija"
              onChange={handleCategoryChange}
            >
              {TOOL_TYPES.map(option => (
                <MenuItem key={option} value={option}>
                  {option === 'All' ? 'Sve kategorije' : CATEGORY_LABELS[option]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="inventory-status-label">Status</InputLabel>
            <Select
              labelId="inventory-status-label"
              value={draftFilters.status}
              label="Status"
              onChange={handleStatusChange}
            >
              {INVENTORY_STATUSES.map(option => (
                <MenuItem key={option} value={option}>
                  {option === 'All' ? 'Svi statusi' : STATUS_LABELS[option]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="inventory-warehouse-label">Magacin</InputLabel>
            <Select
              labelId="inventory-warehouse-label"
              value={draftFilters.warehouse}
              label="Magacin"
              onChange={handleWarehouseChange}
            >
              {WAREHOUSE_OPTIONS.map(option => (
                <MenuItem key={option} value={option}>
                  {option === 'All' ? 'Svi magacini' : option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="inventory-sort-label">Sortiranje</InputLabel>
            <Select
              labelId="inventory-sort-label"
              value={draftFilters.sortBy}
              label="Sortiranje"
              onChange={handleSortChange}
            >
              {SORT_OPTIONS.map(option => (
                <MenuItem key={option} value={option}>
                  {SORT_LABELS[option]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Divider />

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button variant="text" color="inherit" onClick={handleReset}>
              Resetuj filtere
            </Button>
            <Button variant="contained" onClick={handleApply}>
              Primeni filtere
            </Button>
          </Stack>
        </Stack>
      </Popover>
    </Paper>
  );
}
