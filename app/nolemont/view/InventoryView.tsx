'use client';

import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import InventoryTable from '@/app/nolemont/components/InventoryTable';
import InventoryToolbar from '@/app/nolemont/components/InventoryToolbar';
import { INVENTORY_PAGE_SIZE_OPTIONS } from '@/app/nolemont/constants';
import { nolemontApi } from '@/app/nolemont/api';
import {
  InventoryCategory,
  InventoryFilters,
  InventoryItem,
  InventoryLocation,
  ToolCatalogConfig,
  getInventoryDisplayName,
} from '@/app/nolemont/types';
import TransferDialog from '@/app/nolemont/components/TransferDialog';
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import toast from 'react-hot-toast';

const defaultFilters: InventoryFilters = {
  search: '',
  categoryId: 'All',
  brand: 'All',
  powerSourceId: 'All',
  toolGroupId: 'All',
  toolTypeId: 'All',
  impactTypeId: 'All',
  status: 'All',
  locationId: 'All',
  sortBy: 'purchaseDateDesc',
  page: 0,
  rowsPerPage: INVENTORY_PAGE_SIZE_OPTIONS[1],
};

export default function InventoryView() {
  const router = useRouter();
  const [filters, setFilters] = useState<InventoryFilters>(defaultFilters);
  const [rows, setRows] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [allArticles, setAllArticles] = useState<InventoryItem[]>([]);
  const [moveArticleId, setMoveArticleId] = useState<string | null>(null);
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(
    null
  );
  const [total, setTotal] = useState(0);
  const [totalAll, setTotalAll] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReferenceData = useCallback(async () => {
    const [categoryItems, locationItems, catalogConfig, articleItems] =
      await Promise.all([
        nolemontApi.categories.list(),
        nolemontApi.locations.list(),
        nolemontApi.toolCatalogConfig.get(),
        nolemontApi.inventory.listAll(),
      ]);
    setCategories(categoryItems);
    setLocations(locationItems);
    setConfig(catalogConfig);
    setAllArticles(articleItems);
  }, []);

  useEffect(() => {
    loadReferenceData().catch(() =>
      setError('Nije moguće učitati kategorije i lokacije.')
    );
  }, [loadReferenceData]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    nolemontApi.inventory
      .list(filters)
      .then(result => {
        if (!active) return;
        setRows(result.items);
        setTotal(result.total);
        setTotalAll(result.totalAll);
      })
      .catch(() => {
        if (active) setError('Nije moguće učitati inventar.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  const refreshRows = useCallback(async () => {
    const result = await nolemontApi.inventory.list(filters);
    setRows(result.items);
    setTotal(result.total);
    setTotalAll(result.totalAll);
  }, [filters]);

  const deletion = useDeleteConfirmation<InventoryItem>({
    onDelete: item => nolemontApi.inventory.remove(item.id),
    onDeleted: async item => {
      toast.success('Artikal je obrisan.');
      setExpandedArticleId(current => (current === item.id ? null : current));
      // Brisanje poslednjeg reda na stranici vraća na prethodnu stranicu.
      if (rows.length === 1 && filters.page > 0) {
        setFilters(previous => ({ ...previous, page: previous.page - 1 }));
      } else {
        await refreshRows();
      }
      await loadReferenceData();
    },
  });

  const handleItemChanged = (updated: InventoryItem) => {
    setRows(previous =>
      previous.map(row => (row.id === updated.id ? updated : row))
    );
    setAllArticles(previous =>
      previous.map(row => (row.id === updated.id ? updated : row))
    );
  };

  const updateFilter = <K extends keyof InventoryFilters>(
    key: K,
    value: InventoryFilters[K]
  ) => {
    setExpandedArticleId(null);
    setFilters(previous => ({ ...previous, [key]: value, page: 0 }));
  };

  const handleRowsPerPageChange = (event: ChangeEvent<HTMLInputElement>) => {
    setExpandedArticleId(null);
    setFilters(previous => ({
      ...previous,
      page: 0,
      rowsPerPage: Number(event.target.value),
    }));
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
          <Stack spacing={1}>
            <Typography variant="h4" fontWeight={700}>
              Artikli
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Pregled stvarne evidencije alata, opreme i njihove raspodele po
              lokacijama.
            </Typography>
          </Stack>
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => router.push('/nolemont/tools/new')}
            sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
          >
            Dodaj artikal
          </Button>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        {config && (
          <InventoryToolbar
            filters={filters}
            categories={categories}
            locations={locations}
            config={config}
            brands={Array.from(
              new Set(
                allArticles.map(item => item.brand).filter(Boolean) as string[]
              )
            ).sort((a, b) => a.localeCompare(b, 'sr'))}
            onChange={updateFilter}
            onReset={() => {
              setExpandedArticleId(null);
              setFilters(previous => ({
                ...defaultFilters,
                rowsPerPage: previous.rowsPerPage,
              }));
            }}
          />
        )}

        <Typography variant="body2" color="text.secondary">
          Prikazano {total} od {totalAll} artikala
        </Typography>

        {loading || !config ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <InventoryTable
            rows={rows}
            categories={categories}
            locations={locations}
            config={config}
            totalCount={total}
            page={filters.page}
            rowsPerPage={filters.rowsPerPage}
            expandedArticleId={expandedArticleId}
            onToggleExpand={id =>
              setExpandedArticleId(current => (current === id ? null : id))
            }
            onPageChange={(_event, page) => {
              setExpandedArticleId(null);
              setFilters(previous => ({ ...previous, page }));
            }}
            onRowsPerPageChange={handleRowsPerPageChange}
            onEdit={id =>
              router.push(`/nolemont/tools/${encodeURIComponent(id)}/edit`)
            }
            onView={id =>
              router.push(`/nolemont/tools/${encodeURIComponent(id)}`)
            }
            onMove={id => setMoveArticleId(id)}
            onDelete={deletion.request}
            onItemChanged={handleItemChanged}
          />
        )}
      </Stack>
      <TransferDialog
        open={Boolean(moveArticleId)}
        articles={allArticles}
        locations={locations}
        initialArticleId={moveArticleId ?? undefined}
        onClose={() => setMoveArticleId(null)}
        onCompleted={async () => {
          await loadReferenceData();
          await refreshRows();
        }}
      />
      <ConfirmDeleteDialog
        {...deletion.dialogProps}
        title="Obriši artikal?"
        description="Da li ste sigurni da želite da obrišete ovaj artikal?"
        entityName={
          deletion.target ? getInventoryDisplayName(deletion.target) : ''
        }
        entityMeta={deletion.target ? `ID: ${deletion.target.id}` : undefined}
      />
    </Box>
  );
}
