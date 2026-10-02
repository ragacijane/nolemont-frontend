'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import TransferDialog from '@/app/nolemont/components/TransferDialog';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticleTransfer,
  InventoryCategory,
  InventoryItem,
  InventoryLocation,
  ToolCatalogConfig,
  getInventoryQuantity,
} from '@/app/nolemont/types';
import { getToolOptionName } from '@/app/nolemont/data/toolCatalogConfiguration';

export default function ArticleDetailsView({ itemId }: { itemId: string }) {
  const router = useRouter();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [history, setHistory] = useState<ArticleTransfer[]>([]);
  const [moveOpen, setMoveOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [article, locationRows, categoryRows, catalogConfig, transfers] =
        await Promise.all([
          nolemontApi.inventory.get(itemId),
          nolemontApi.locations.list(),
          nolemontApi.categories.list(),
          nolemontApi.toolCatalogConfig.get(),
          nolemontApi.transfers.list({ articleId: itemId }),
        ]);
      if (!article) setError('Traženi artikal ne postoji.');
      setItem(article);
      setLocations(locationRows);
      setCategories(categoryRows);
      setConfig(catalogConfig);
      setHistory(transfers);
    } catch {
      setError('Podaci o artiklu trenutno nisu dostupni.');
    } finally {
      setLoading(false);
    }
  }, [itemId]);
  useEffect(() => {
    load();
  }, [load]);
  const locationMap = useMemo(
    () => new Map(locations.map(row => [row.id, row.name])),
    [locations]
  );
  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  if (!item || !config)
    return <Alert severity="error">{error ?? 'Artikal ne postoji.'}</Alert>;

  const details = [
    ['Brend', item.brand],
    ['Model', item.modelNumber],
    ['Kataloški broj', item.catalogNumber],
    ['Serijski broj', item.serialNumber],
    ['Interna oznaka', item.id],
    [
      'Poslovna kategorija',
      categories.find(row => row.id === item.categoryId)?.name,
    ],
    [
      'Funkcionalna grupa',
      item.toolGroupId
        ? getToolOptionName(config.groups, item.toolGroupId)
        : '',
    ],
    [
      'Tip',
      item.toolTypeId ? getToolOptionName(config.types, item.toolTypeId) : '',
    ],
    [
      'Izvor napajanja',
      item.powerSourceId
        ? getToolOptionName(config.powerSources, item.powerSourceId)
        : '',
    ],
    [
      'Režim udara',
      item.impactTypeId
        ? getToolOptionName(config.impactTypes, item.impactTypeId)
        : '',
    ],
  ].filter(([, value]) => value);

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
        <Button
          color="inherit"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => router.push('/nolemont')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Nazad na artikle
        </Button>
        {error && <Alert severity="error">{error}</Alert>}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {item.brand} {item.modelNumber || item.name}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {item.name}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={() =>
                router.push(
                  `/nolemont/tools/${encodeURIComponent(item.id)}/edit`
                )
              }
            >
              Izmeni
            </Button>
            <Button
              variant="contained"
              startIcon={<SwapHorizRoundedIcon />}
              onClick={() => setMoveOpen(true)}
            >
              Premesti
            </Button>
          </Stack>
        </Stack>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Osnovni podaci
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                lg: 'repeat(3, 1fr)',
              },
              gap: 2,
            }}
          >
            {details.map(([label, value]) => (
              <Box key={label}>
                <Typography variant="caption" color="text.secondary">
                  {label}
                </Typography>
                <Typography>{value}</Typography>
              </Box>
            ))}
          </Box>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={700}>
              Raspodela po lokacijama
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ukupno: {getInventoryQuantity(item)} komada
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                  Lokacija
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                >
                  Količina
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {item.allocations.map(allocation => (
                <TableRow key={allocation.locationId}>
                  <TableCell>
                    {locationMap.get(allocation.locationId) ??
                      'Nepoznata lokacija'}
                  </TableCell>
                  <TableCell align="right">{allocation.quantity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={700}>
              Istorija premeštanja
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                {[
                  'Datum',
                  'Sa lokacije',
                  'Na lokaciju',
                  'Količina',
                  'Napomena',
                  'Izvršio',
                ].map(label => (
                  <TableCell
                    key={label}
                    sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                  >
                    {label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {history.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    Još nema evidentiranih premeštaja.
                  </TableCell>
                </TableRow>
              ) : (
                history.map(row => (
                  <TableRow key={row.id}>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{locationMap.get(row.fromLocationId)}</TableCell>
                    <TableCell>{locationMap.get(row.toLocationId)}</TableCell>
                    <TableCell>{row.quantity}</TableCell>
                    <TableCell>{row.note || '—'}</TableCell>
                    <TableCell>{row.createdBy}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Paper>
      </Stack>
      <TransferDialog
        open={moveOpen}
        articles={[item]}
        locations={locations}
        initialArticleId={item.id}
        onClose={() => setMoveOpen(false)}
        onCompleted={load}
      />
    </Box>
  );
}
