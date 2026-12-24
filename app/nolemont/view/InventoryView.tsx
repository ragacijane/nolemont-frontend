'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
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
import { useDebouncedValue } from '@/app/nolemont/utils/useDebouncedValue';
import {
  InventoryBrand,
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
import { usePermissions } from '@/components/auth/usePermissions';

const defaultFilters: InventoryFilters = {
  search: '',
  categoryId: 'All',
  brandId: 'All',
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
  const { t } = useTranslation();
  const { can } = usePermissions();
  const router = useRouter();
  const [filters, setFilters] = useState<InventoryFilters>(defaultFilters);
  const [rows, setRows] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [brands, setBrands] = useState<InventoryBrand[]>([]);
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
    const [
      categoryItems,
      brandItems,
      locationItems,
      catalogConfig,
      articleItems,
    ] = await Promise.all([
      nolemontApi.categories.list(),
      nolemontApi.brands.list(),
      nolemontApi.locations.list(),
      nolemontApi.toolCatalogConfig.get(),
      nolemontApi.inventory.listAll(),
    ]);
    setCategories(categoryItems);
    setBrands(brandItems);
    setLocations(locationItems);
    setConfig(catalogConfig);
    setAllArticles(articleItems);
  }, []);

  useEffect(() => {
    loadReferenceData().catch(loadError =>
      setError(describeLoadError(t('tools.reference_data_failed'), loadError))
    );
  }, [loadReferenceData, t]);

  const debouncedSearch = useDebouncedValue(filters.search);
  const query = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [debouncedSearch, filters]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    nolemontApi.inventory
      .list(query)
      .then(result => {
        if (!active) return;
        setRows(result.items);
        setTotal(result.total);
        setTotalAll(result.totalAll);
      })
      .catch(loadError => {
        if (active)
          setError(describeLoadError(t('tools.load_failed'), loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, t]);

  const refreshRows = useCallback(async () => {
    const result = await nolemontApi.inventory.list(query);
    setRows(result.items);
    setTotal(result.total);
    setTotalAll(result.totalAll);
  }, [query]);

  const deletion = useDeleteConfirmation<InventoryItem>({
    onDelete: item => nolemontApi.inventory.remove(item.id),
    onDeleted: async item => {
      toast.success(t('tools.deleted'));
      setExpandedArticleId(current => (current === item.id ? null : current));
      // Deleting the last row of a page goes back to the previous page.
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
              {t('tools.title')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('tools.description')}
            </Typography>
          </Stack>
          {can('PERM_ARTICLE_CREATE') && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => router.push('/tools/new')}
              sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
            >
              {t('tools.add')}
            </Button>
          )}
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        {config && (
          <InventoryToolbar
            filters={filters}
            categories={categories}
            locations={locations.filter(item => !item.closedAt)}
            config={config}
            brands={brands.filter(brand =>
              allArticles.some(item => item.brandId === brand.id)
            )}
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
          {t('common.shown_tools', { shown: total, total: totalAll })}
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
            onEdit={
              can('PERM_ARTICLE_UPDATE')
                ? id => router.push(`/tools/${encodeURIComponent(id)}/edit`)
                : undefined
            }
            onView={id => router.push(`/tools/${encodeURIComponent(id)}`)}
            onMove={can('PERM_TRANSFER_CREATE') ? setMoveArticleId : undefined}
            onDelete={can('PERM_ARTICLE_DELETE') ? deletion.request : undefined}
            onItemChanged={
              can('PERM_ARTICLE_UPDATE') ? handleItemChanged : undefined
            }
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
        title={t('tools.delete_title')}
        description={t('tools.delete_question')}
        entityName={
          deletion.target ? getInventoryDisplayName(deletion.target) : ''
        }
        entityMeta={
          deletion.target
            ? t('common.code_value', { code: deletion.target.code })
            : undefined
        }
      />
    </Box>
  );
}
