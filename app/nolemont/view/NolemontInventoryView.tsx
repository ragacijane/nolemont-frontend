'use client';

import { ChangeEvent, useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';
import InventoryTable from '@/app/nolemont/components/InventoryTable';
import InventoryToolbar from '@/app/nolemont/components/InventoryToolbar';
import {
  INVENTORY_PAGE_SIZE_OPTIONS,
} from '@/app/nolemont/constants';
import { mockInventoryRows } from '@/app/nolemont/data/mockInventory';
import { InventoryFilters } from '@/app/nolemont/types/inventory';

const defaultFilters: InventoryFilters = {
  search: '',
  category: 'All',
  status: 'All',
  warehouse: 'All',
  sortBy: 'purchaseDateDesc',
  page: 0,
  rowsPerPage: INVENTORY_PAGE_SIZE_OPTIONS[1],
};

export default function NolemontInventoryView() {
  const [filters, setFilters] = useState<InventoryFilters>(defaultFilters);

  const filteredRows = useMemo(() => {
    const filtered = mockInventoryRows.filter(row => {
      const matchesSearch = row.name
        .toLowerCase()
        .includes(filters.search.trim().toLowerCase());
      const matchesCategory =
        filters.category === 'All' || row.category === filters.category;
      const matchesStatus =
        filters.status === 'All' || row.status === filters.status;
      const matchesWarehouse =
        filters.warehouse === 'All' || row.warehouse === filters.warehouse;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesWarehouse
      );
    });

    return [...filtered].sort((firstRow, secondRow) => {
      switch (filters.sortBy) {
        case 'purchaseDateAsc':
          return (
            new Date(firstRow.purchaseDate).getTime() -
            new Date(secondRow.purchaseDate).getTime()
          );
        case 'nameAsc':
          return firstRow.name.localeCompare(secondRow.name, 'sr');
        case 'nameDesc':
          return secondRow.name.localeCompare(firstRow.name, 'sr');
        case 'purchaseDateDesc':
        default:
          return (
            new Date(secondRow.purchaseDate).getTime() -
            new Date(firstRow.purchaseDate).getTime()
          );
      }
    });
  }, [
    filters.category,
    filters.search,
    filters.sortBy,
    filters.status,
    filters.warehouse,
  ]);

  const paginatedRows = useMemo(() => {
    const start = filters.page * filters.rowsPerPage;
    const end = start + filters.rowsPerPage;

    return filteredRows.slice(start, end);
  }, [filteredRows, filters.page, filters.rowsPerPage]);

  const handleSearchChange = (value: string) => {
    setFilters(prev => ({
      ...prev,
      search: value,
      page: 0,
    }));
  };

  const handleCategoryChange = (value: InventoryFilters['category']) => {
    setFilters(prev => ({
      ...prev,
      category: value,
      page: 0,
    }));
  };

  const handleStatusChange = (value: InventoryFilters['status']) => {
    setFilters(prev => ({
      ...prev,
      status: value,
      page: 0,
    }));
  };

  const handleWarehouseChange = (value: InventoryFilters['warehouse']) => {
    setFilters(prev => ({
      ...prev,
      warehouse: value,
      page: 0,
    }));
  };

  const handleSortChange = (value: InventoryFilters['sortBy']) => {
    setFilters(prev => ({
      ...prev,
      sortBy: value,
      page: 0,
    }));
  };

  const handlePageChange = (_event: unknown, nextPage: number) => {
    setFilters(prev => ({
      ...prev,
      page: nextPage,
    }));
  };

  const handleRowsPerPageChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({
      ...prev,
      page: 0,
      rowsPerPage: parseInt(event.target.value, 10),
    }));
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: 'grey.50', minHeight: '100vh' }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h4" fontWeight={700}>
            Nolemont inventar
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Pregled alata, opreme i masina iz lokalnog mock dataseta za magacin i
            administraciju.
          </Typography>
        </Stack>

        <Card
          elevation={0}
          sx={{
            borderRadius: 4,
            background:
              'linear-gradient(135deg, rgba(25,118,210,0.08) 0%, rgba(46,125,50,0.08) 100%)',
            border: theme => `1px solid ${theme.palette.divider}`,
          }}
        >
          <CardContent>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              justifyContent="space-between"
            >
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Pregled magacina
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  {filteredRows.length} stavki odgovara trenutnim filterima
                </Typography>
              </Box>
              <Stack direction="row" spacing={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Ukupno artikala
                  </Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {mockInventoryRows.length}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Prikazano na strani
                  </Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {paginatedRows.length}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <InventoryToolbar
          filters={filters}
          onSearchChange={handleSearchChange}
          onCategoryChange={handleCategoryChange}
          onStatusChange={handleStatusChange}
          onWarehouseChange={handleWarehouseChange}
          onSortChange={handleSortChange}
          onResetFilters={() =>
            setFilters(prev => ({
              ...prev,
              category: 'All',
              status: 'All',
              warehouse: 'All',
              sortBy: 'purchaseDateDesc',
              page: 0,
              rowsPerPage: prev.rowsPerPage ?? INVENTORY_PAGE_SIZE_OPTIONS[1],
            }))
          }
        />

        <InventoryTable
          rows={paginatedRows}
          totalCount={filteredRows.length}
          page={filters.page}
          rowsPerPage={filters.rowsPerPage}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
      </Stack>
    </Box>
  );
}
