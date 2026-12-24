'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticleTransfer,
  getInventoryDisplayName,
  InventoryLocation,
} from '@/app/nolemont/types';
import { formatDate } from '@/app/nolemont/utils/format';
import {
  getToolsAtLocation,
  ToolAtLocation,
} from '@/app/nolemont/utils/inventoryPieces';

interface CloseLocationDialogProps {
  /** The site being closed; null closes the dialog. */
  location: InventoryLocation | null;
  onClose: () => void;
  onClosed: () => void | Promise<void>;
}

interface Blockers {
  tools: ToolAtLocation[];
  transfers: ArticleTransfer[];
}

/** Shows what still has to be returned or dispatched before closing. */
export default function CloseLocationDialog({
  location,
  onClose,
  onClosed,
}: CloseLocationDialogProps) {
  const { t } = useTranslation();
  const [blockers, setBlockers] = useState<Blockers | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!location) return undefined;
    let active = true;
    setBlockers(null);
    setError(null);
    Promise.all([
      nolemontApi.inventory.listAll(),
      nolemontApi.transfers.list({
        locationId: location.id,
        hasDeliveryNote: false,
      }),
    ])
      .then(([items, transfers]) => {
        if (active)
          setBlockers({
            tools: getToolsAtLocation(items, location.id),
            transfers,
          });
      })
      .catch(loadError => {
        if (active)
          setError(describeLoadError(t('sites.close_check_failed'), loadError));
      });
    return () => {
      active = false;
    };
  }, [location, t]);

  if (!location) return null;

  const canClose =
    blockers !== null &&
    blockers.tools.length === 0 &&
    blockers.transfers.length === 0;

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      await nolemontApi.locations.close(location.id);
      await onClosed();
    } catch (closeError) {
      setError(
        closeError instanceof Error
          ? closeError.message
          : t('sites.close_failed')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={() => !saving && onClose()} fullWidth maxWidth="sm">
      <DialogTitle>
        {t('sites.close_title')} {location.name}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <ErrorAlert message={error} />
          {!blockers && !error && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress />
            </Box>
          )}
          {canClose && <Typography>{t('sites.close_ready')}</Typography>}
          {blockers && !canClose && (
            <Alert severity="warning">{t('sites.close_blocked')}</Alert>
          )}
          {blockers && blockers.tools.length > 0 && (
            <Box>
              <Typography fontWeight={700}>
                {t('sites.close_remaining_tools')}
              </Typography>
              {blockers.tools.map(({ item, quantity, serialNumbers }) => (
                <Typography key={item.id} variant="body2">
                  <Link component={NextLink} href={`/tools/${item.id}`}>
                    {getInventoryDisplayName(item)}
                  </Link>
                  , {quantity} {item.unit}
                  {serialNumbers.length > 0 &&
                    ` (SN: ${serialNumbers.join(', ')})`}
                </Typography>
              ))}
            </Box>
          )}
          {blockers && blockers.transfers.length > 0 && (
            <Box>
              <Typography fontWeight={700}>
                {t('sites.close_transfers_without_note')}
              </Typography>
              {blockers.transfers.map(transfer => (
                <Typography key={transfer.id} variant="body2">
                  {formatDate(transfer.date)}{' '}
                  {getInventoryDisplayName(transfer.article)},{' '}
                  {transfer.quantity} {transfer.article.unit}:{' '}
                  {transfer.fromLocation.name} → {transfer.toLocation.name}
                </Typography>
              ))}
              <Link component={NextLink} href="/transfers" variant="body2">
                {t('sites.close_create_note')}
              </Link>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>
          {t('common.cancel')}
        </Button>
        <Button
          variant="contained"
          onClick={submit}
          disabled={saving || !canClose}
        >
          {saving ? t('sites.closing') : t('sites.close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
