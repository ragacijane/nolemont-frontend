'use client';

import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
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
import { usePermissions } from '@/components/auth/usePermissions';
import TransferDialog from '@/app/nolemont/components/TransferDialog';
import { nolemontApi } from '@/app/nolemont/api';
import AddPiecesDialog from '@/app/nolemont/components/AddPiecesDialog';
import ConfirmDeleteDialog from '@/app/nolemont/components/ConfirmDeleteDialog';
import SerialNumberDialog from '@/app/nolemont/components/SerialNumberDialog';
import { PieceStatusChip } from '@/app/nolemont/components/StatusChips';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { useDeleteConfirmation } from '@/app/nolemont/components/useDeleteConfirmation';
import { formatDate } from '@/app/nolemont/utils/format';
import {
  ArticleTransfer,
  InventoryCategory,
  InventoryItem,
  InventoryLocation,
  ToolCatalogConfig,
  ToolSerialNumber,
  getInventoryDisplayName,
  getInventoryQuantity,
} from '@/app/nolemont/types';
import { getToolOptionName } from '@/app/nolemont/utils/toolCatalog';

export default function ArticleDetailsView({ itemId }: { itemId: string }) {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const canUpdate = can('PERM_ARTICLE_UPDATE');
  const canDelete = can('PERM_ARTICLE_DELETE');
  const router = useRouter();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [history, setHistory] = useState<ArticleTransfer[]>([]);
  const [moveOpen, setMoveOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editedPiece, setEditedPiece] = useState<ToolSerialNumber | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [article, locationRows, categoryRows, catalogConfig, transfers] =
        await Promise.all([
          nolemontApi.inventory.get(itemId),
          nolemontApi.locations.list(),
          nolemontApi.categories.list(),
          nolemontApi.toolCatalogConfig.get(),
          nolemontApi.transfers.list({ articleId: itemId }),
        ]);
      setItem(article);
      setLocations(locationRows);
      setCategories(categoryRows);
      setConfig(catalogConfig);
      setHistory(transfers);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : t('tools.details_unavailable')
      );
    } finally {
      setLoading(false);
    }
  }, [itemId, t]);
  useEffect(() => {
    load();
  }, [load]);
  const locationMap = useMemo(
    () => new Map(locations.map(row => [row.id, row.name])),
    [locations]
  );
  const pieceDeletion = useDeleteConfirmation<ToolSerialNumber>({
    onDelete: piece =>
      nolemontApi.inventory.removeSerialNumber(itemId, piece.id),
    onDeleted: async () => {
      toast.success(t('pieces.deleted'));
      await load();
    },
  });
  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  if (!item || !config)
    return <Alert severity="error">{error ?? t('tools.not_found')}</Alert>;

  const details = [
    [t('tools.brand'), item.brand],
    [t('tools.model'), item.modelNumber],
    [t('tools.catalog_number'), item.catalogNumber],
    [t('common.code'), item.code],
    [t('common.unit'), item.unit],
    [
      t('tools.category'),
      categories.find(row => row.id === item.categoryId)?.name,
    ],
    [
      t('tools.tool_group'),
      item.toolGroupId
        ? getToolOptionName(config.groups, item.toolGroupId)
        : '',
    ],
    [
      t('tools.type'),
      item.toolTypeId ? getToolOptionName(config.types, item.toolTypeId) : '',
    ],
    [
      t('tools.power_source'),
      item.powerSourceId
        ? getToolOptionName(config.powerSources, item.powerSourceId)
        : '',
    ],
    [
      t('tools.impact_type'),
      item.impactTypeId
        ? getToolOptionName(config.impactTypes, item.impactTypeId)
        : '',
    ],
    [
      t('tools.purchase_date'),
      item.purchaseDate && formatDate(item.purchaseDate),
    ],
    [t('tools.vendor'), item.vendor],
    [t('tools.invoice_number'), item.invoiceNumber],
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
          onClick={() => router.push('/tools')}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('tools.back')}
        </Button>
        {error && <Alert severity="error">{error}</Alert>}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {getInventoryDisplayName(item)}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {item.name}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            {canUpdate && (
              <Button
                variant="outlined"
                startIcon={<EditOutlinedIcon />}
                onClick={() =>
                  router.push(`/tools/${encodeURIComponent(item.id)}/edit`)
                }
              >
                {t('common.edit')}
              </Button>
            )}
            {can('PERM_ARTICLE_CREATE') && (
              <Button
                variant="outlined"
                startIcon={<AddRoundedIcon />}
                onClick={() => setAddOpen(true)}
              >
                {t('pieces.add')}
              </Button>
            )}
            {can('PERM_TRANSFER_CREATE') && (
              <Button
                variant="contained"
                startIcon={<SwapHorizRoundedIcon />}
                onClick={() => setMoveOpen(true)}
              >
                {t('transfers.move')}
              </Button>
            )}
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
            {t('common.basic_info')}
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
              {t('tools.distribution')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('common.total_label')} {getInventoryQuantity(item)} {item.unit}
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.50' }}>
                  {t('common.site_or_warehouse')}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                >
                  {t('common.quantity')}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {item.allocations.map(allocation => (
                <TableRow key={allocation.locationId}>
                  <TableCell>
                    {locationMap.get(allocation.locationId) ??
                      t('sites.unknown')}
                  </TableCell>
                  <TableCell align="right">{allocation.quantity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
        {item.serialTracked && (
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
                {t('pieces.by_serial_number')}
              </Typography>
            </Box>
            <Table>
              <TableHead>
                <TableRow>
                  {[
                    t('pieces.serial_number'),
                    t('pieces.where'),
                    t('common.status'),
                    t('common.note'),
                  ].map(label => (
                    <TableCell
                      key={label}
                      sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                    >
                      {label}
                    </TableCell>
                  ))}
                  {(canUpdate || canDelete) && <TableActionsHeadCell />}
                </TableRow>
              </TableHead>
              <TableBody>
                {item.serialNumbers.map(piece => (
                  <TableRow key={piece.id} hover>
                    <TableCell>{piece.serialNumber}</TableCell>
                    <TableCell>
                      {locationMap.get(piece.locationId) ?? t('sites.unknown')}
                    </TableCell>
                    <TableCell>
                      <PieceStatusChip piece={piece} />
                    </TableCell>
                    <TableCell>{piece.note || '—'}</TableCell>
                    {(canUpdate || canDelete) && (
                      <TableActionsCell>
                        {canUpdate && (
                          <TableIconButton
                            label={t('pieces.edit')}
                            icon={EditOutlinedIcon}
                            onClick={() => setEditedPiece(piece)}
                          />
                        )}
                        {canDelete && (
                          <TableIconButton
                            label={t('pieces.delete')}
                            icon={DeleteOutlineRoundedIcon}
                            color="error"
                            onClick={() => pieceDeletion.request(piece)}
                          />
                        )}
                      </TableActionsCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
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
              {t('transfers.history')}
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                {[
                  t('common.date'),
                  t('common.from'),
                  t('common.to'),
                  t('common.quantity'),
                  t('pieces.serial_numbers'),
                  t('common.note'),
                  t('transfers.created_by'),
                  t('delivery_notes.note'),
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
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    {t('transfers.none_yet')}
                  </TableCell>
                </TableRow>
              ) : (
                history.map(row => (
                  <TableRow key={row.id}>
                    <TableCell>{formatDate(row.date)}</TableCell>
                    <TableCell>{row.fromLocation.name}</TableCell>
                    <TableCell>{row.toLocation.name}</TableCell>
                    <TableCell>{row.quantity}</TableCell>
                    <TableCell>{row.serialNumbers.join(', ') || '—'}</TableCell>
                    <TableCell>{row.note || '—'}</TableCell>
                    <TableCell>{row.createdBy}</TableCell>
                    <TableCell>
                      {row.deliveryNote ? (
                        <Link
                          component={NextLink}
                          href={`/delivery-notes/${row.deliveryNote.id}`}
                        >
                          {row.deliveryNote.number}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </TableCell>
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
      <AddPiecesDialog
        open={addOpen}
        item={item}
        onClose={() => setAddOpen(false)}
        onAdded={setItem}
      />
      <SerialNumberDialog
        itemId={item.id}
        piece={editedPiece}
        onClose={() => setEditedPiece(null)}
        onSaved={setItem}
      />
      <ConfirmDeleteDialog
        {...pieceDeletion.dialogProps}
        title={t('pieces.delete_title')}
        description={t('pieces.delete_hint')}
        entityName={pieceDeletion.target?.serialNumber ?? ''}
      />
    </Box>
  );
}
