'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import { InventoryItem, InventoryLocation } from '@/app/nolemont/types';
import { formatDate } from '@/app/nolemont/utils/format';

export default function LocationDetailsView({
  locationId,
}: {
  locationId: string;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const [location, setLocation] = useState<InventoryLocation | null>(null);
  const [articles, setArticles] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    Promise.all([nolemontApi.locations.list(), nolemontApi.inventory.listAll()])
      .then(([locations, inventory]) => {
        setLocation(locations.find(item => item.id === locationId) ?? null);
        setArticles(
          inventory.filter(item =>
            item.allocations.some(
              allocation =>
                allocation.locationId === locationId && allocation.quantity > 0
            )
          )
        );
      })
      .catch(loadError =>
        setError(describeLoadError(t('common.data_unavailable'), loadError))
      )
      .finally(() => setLoading(false));
  }, [locationId, t]);
  const quantities = useMemo(
    () =>
      new Map(
        articles.map(article => [
          article.id,
          article.allocations.find(item => item.locationId === locationId)
            ?.quantity ?? 0,
        ])
      ),
    [articles, locationId]
  );
  const total = Array.from(quantities.values()).reduce(
    (sum, quantity) => sum + quantity,
    0
  );
  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  if (!location)
    return <Alert severity="error">{error ?? t('sites.not_found')}</Alert>;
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
          onClick={() => router.push('/locations')}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('sites.back')}
        </Button>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            {location.name}
          </Typography>
          <Typography color="text.secondary">
            {t('common.code_label')} {location.code}
          </Typography>
        </Box>
        {location.closedAt && (
          <Alert severity="info">
            {t('sites.closed_on')} {formatDate(location.closedAt)}
          </Alert>
        )}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            {t('common.basic_info')}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            {[
              [t('sites.contact'), location.primaryContact || '—'],
              [t('sites.opened_at'), formatDate(location.openedAt)],
              [t('common.address'), location.address || '—'],
              [t('sites.total_tool_count'), String(total)],
            ].map(([label, value]) => (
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
              {t('sites.assigned_tools')}
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                {[
                  t('common.code'),
                  t('common.name'),
                  t('tools.brand'),
                  t('tools.model'),
                  t('pieces.serial_numbers'),
                  t('common.quantity'),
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
              {articles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    {t('sites.no_tools')}
                  </TableCell>
                </TableRow>
              ) : (
                articles.map(article => (
                  <TableRow key={article.id} hover>
                    <TableCell>{article.code}</TableCell>
                    <TableCell>
                      <Link
                        component="button"
                        underline="hover"
                        onClick={() =>
                          router.push(
                            `/tools/${encodeURIComponent(article.id)}`
                          )
                        }
                      >
                        {article.name}
                      </Link>
                    </TableCell>
                    <TableCell>{article.brand || '—'}</TableCell>
                    <TableCell>{article.modelNumber || '—'}</TableCell>
                    <TableCell>
                      {article.serialNumbers
                        .filter(piece => piece.locationId === locationId)
                        .map(piece => piece.serialNumber)
                        .join(', ') || '—'}
                    </TableCell>
                    <TableCell>{quantities.get(article.id)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Paper>
      </Stack>
    </Box>
  );
}
