'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticleTransfer,
  getInventoryDisplayName,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';
import { formatDate } from '@/app/nolemont/utils/format';
import { getDashboardSummary } from '@/app/nolemont/utils/dashboardSummary';

const LIST_LIMIT = 5;

interface StatCardProps {
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
  href: string;
}

const StatCard = ({ label, value, detail, icon, href }: StatCardProps) => (
  <Paper
    component={Link}
    href={href}
    elevation={0}
    sx={{
      p: 2.5,
      display: 'block',
      border: theme => `1px solid ${theme.palette.divider}`,
      borderRadius: 3,
      '&:hover': { borderColor: 'primary.main' },
    }}
  >
    <Stack direction="row" justifyContent="space-between" spacing={1}>
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>
      <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
    </Stack>
    <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
      {value}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {detail}
    </Typography>
  </Paper>
);

interface PanelProps {
  title: string;
  linkLabel: string;
  href: string;
  children: ReactNode;
}

const Panel = ({ title, linkLabel, href, children }: PanelProps) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      border: theme => `1px solid ${theme.palette.divider}`,
      borderRadius: 3,
      minWidth: 0,
    }}
  >
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      spacing={1}
      sx={{ mb: 2 }}
    >
      <Typography variant="h6" fontWeight={700}>
        {title}
      </Typography>
      <Button component={Link} href={href} size="small">
        {linkLabel}
      </Button>
    </Stack>
    {children}
  </Paper>
);

const EmptyText = ({ children }: { children: ReactNode }) => (
  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
    {children}
  </Typography>
);

export default function DashboardView() {
  const { t } = useTranslation();
  const [articles, setArticles] = useState<InventoryItem[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [transfers, setTransfers] = useState<ArticleTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      nolemontApi.inventory.listAll(),
      nolemontApi.locations.list(),
      nolemontApi.transfers.list(),
    ])
      .then(([articleRows, locationRows, transferRows]) => {
        setArticles(articleRows);
        setLocations(locationRows);
        setTransfers(transferRows);
      })
      .catch(loadError =>
        setError(describeLoadError(t('common.data_unavailable'), loadError))
      )
      .finally(() => setLoading(false));
  }, [t]);

  const summary = useMemo(
    () => getDashboardSummary(articles, locations),
    [articles, locations]
  );
  const withoutNoteCount = transfers.filter(item => !item.deliveryNote).length;
  const maxSiteQuantity = Math.max(1, ...summary.sites.map(s => s.quantity));

  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  if (error) return <Alert severity="error">{error}</Alert>;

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
        <Box>
          <Typography variant="h4" fontWeight={700}>
            {t('dashboard.title')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {t('dashboard.description')}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              xl: 'repeat(4, 1fr)',
            },
          }}
        >
          <StatCard
            label={t('dashboard.active_sites')}
            value={summary.siteCount}
            detail={t('dashboard.sites_with_tools', {
              total: summary.sitesWithToolsCount,
            })}
            icon={<PlaceOutlinedIcon />}
            href="/locations"
          />
          <StatCard
            label={t('dashboard.assigned_tools')}
            value={summary.assignedQuantity}
            detail={t('dashboard.assigned_pieces', {
              total: summary.totalQuantity,
            })}
            icon={<EngineeringOutlinedIcon />}
            href="/transfers"
          />
          <StatCard
            label={t('dashboard.in_warehouse')}
            value={summary.warehouseQuantity}
            detail={t('dashboard.pieces_in_warehouse')}
            icon={<WarehouseOutlinedIcon />}
            href="/tools"
          />
          <StatCard
            label={t('dashboard.in_maintenance')}
            value={summary.maintenanceQuantity}
            detail={t('dashboard.maintenance_pieces', {
              total: summary.maintenanceItems.length,
            })}
            icon={<BuildOutlinedIcon />}
            href="/tools"
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            alignItems: 'start',
            gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
          }}
        >
          <Panel
            title={t('dashboard.tools_by_site')}
            linkLabel={t('dashboard.all_sites')}
            href="/locations"
          >
            {summary.sites.length === 0 ? (
              <EmptyText>{t('sites.none_yet')}</EmptyText>
            ) : (
              <Stack spacing={1.5}>
                {summary.sites.map(site => (
                  <Box
                    key={site.id}
                    component={Link}
                    href={`/locations/${site.id}`}
                    title={t('dashboard.site_quantity', {
                      name: site.name,
                      quantity: site.quantity,
                    })}
                    sx={{ display: 'block' }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      spacing={2}
                    >
                      <Typography variant="body2" noWrap>
                        {site.name}
                      </Typography>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {site.quantity} {t('common.piece_unit')}
                      </Typography>
                    </Stack>
                    <Box
                      sx={{
                        mt: 0.5,
                        height: 8,
                        borderRadius: '0 4px 4px 0',
                        bgcolor: 'grey.100',
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${(site.quantity / maxSiteQuantity) * 100}%`,
                          borderRadius: '0 4px 4px 0',
                          bgcolor: 'primary.main',
                        }}
                      />
                    </Box>
                  </Box>
                ))}
              </Stack>
            )}
          </Panel>

          <Stack spacing={2} sx={{ minWidth: 0 }}>
            <Panel
              title={t('transfers.latest')}
              linkLabel={t('transfers.all')}
              href="/transfers"
            >
              {withoutNoteCount > 0 && (
                <Typography
                  variant="body2"
                  color="warning.dark"
                  sx={{ mb: 1.5 }}
                >
                  {t('transfers.without_note_label')} {withoutNoteCount}
                </Typography>
              )}
              {transfers.length === 0 ? (
                <EmptyText>{t('transfers.none_yet')}</EmptyText>
              ) : (
                <Stack spacing={1.5}>
                  {transfers.slice(0, LIST_LIMIT).map(transfer => (
                    <Box key={transfer.id}>
                      <Typography variant="body2" fontWeight={600}>
                        {getInventoryDisplayName(transfer.article)},{' '}
                        {transfer.quantity} {transfer.article.unit}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {transfer.fromLocation.name} →{' '}
                        {transfer.toLocation.name}, {formatDate(transfer.date)}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </Panel>

            <Panel
              title={t('dashboard.tools_in_maintenance')}
              linkLabel={t('dashboard.all_tools')}
              href="/tools"
            >
              {summary.maintenanceItems.length === 0 ? (
                <EmptyText>{t('dashboard.no_tools_in_maintenance')}</EmptyText>
              ) : (
                <Stack spacing={1.5}>
                  {summary.maintenanceItems
                    .slice(0, LIST_LIMIT)
                    .map(({ item, quantity }) => (
                      <Stack
                        key={item.id}
                        component={Link}
                        href={`/tools/${encodeURIComponent(item.id)}`}
                        direction="row"
                        justifyContent="space-between"
                        spacing={2}
                      >
                        <Typography variant="body2" noWrap>
                          {getInventoryDisplayName(item)}
                        </Typography>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {quantity} {item.unit}
                        </Typography>
                      </Stack>
                    ))}
                </Stack>
              )}
            </Panel>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
