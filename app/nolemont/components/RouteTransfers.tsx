'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, MenuItem, TextField, Typography } from '@mui/material';
import { ArticleTransfer, getInventoryDisplayName } from '@/app/nolemont/types';
import {
  getMainRoute,
  getTotalQuantity,
  groupTransfersByRoute,
  TransferRoute,
} from '@/app/nolemont/utils/deliveryNotes';

const getRouteName = ({ fromLocation, toLocation }: TransferRoute) =>
  `${fromLocation.name} → ${toLocation.name}`;

/** A delivery note has one route, so one of the selected routes is used. */
export function useRouteChoice(open: boolean, transfers: ArticleTransfer[]) {
  const [key, setKey] = useState<string | null>(null);
  const routes = useMemo(() => groupTransfersByRoute(transfers), [transfers]);

  useEffect(() => {
    if (open) setKey(null);
  }, [open]);

  return {
    routes,
    route: routes.find(item => item.key === key) ?? getMainRoute(routes),
    setRouteKey: setKey,
  };
}

interface RouteTransfersProps {
  routes: TransferRoute[];
  route: TransferRoute;
  disabled: boolean;
  onChange: (key: string) => void;
}

/** Shows which selected transfers are used and which ones stay as they are. */
export default function RouteTransfers({
  routes,
  route,
  disabled,
  onChange,
}: RouteTransfersProps) {
  const { t } = useTranslation();
  const others = routes.filter(item => item.key !== route.key);

  return (
    <>
      {others.length > 0 ? (
        <TextField
          select
          label={t('delivery_notes.route')}
          value={route.key}
          disabled={disabled}
          onChange={event => onChange(event.target.value)}
        >
          {routes.map(item => (
            <MenuItem key={item.key} value={item.key}>
              {getRouteName(item)} ({item.transfers.length})
            </MenuItem>
          ))}
        </TextField>
      ) : (
        <Typography fontWeight={700}>{getRouteName(route)}</Typography>
      )}
      <Box>
        <Typography variant="subtitle2">
          {t('delivery_notes.included_items')}
        </Typography>
        {route.transfers.map(({ id, article, quantity, serialNumbers }) => (
          <Typography key={id} variant="body2">
            {getInventoryDisplayName(article)}, {quantity} {article.unit}
            {serialNumbers.length > 0 &&
              ` (${t('pieces.serial_number_short')} ${serialNumbers.join(', ')})`}
          </Typography>
        ))}
        <Typography variant="body2" color="text.secondary">
          {t('delivery_notes.total_pieces', {
            total: getTotalQuantity(route.transfers),
          })}
        </Typography>
      </Box>
      {others.length > 0 && (
        <Alert severity="info">
          {t('delivery_notes.remaining_transfers')}
          {others.map(item => (
            <Box key={item.key}>
              {getRouteName(item)} ({item.transfers.length})
            </Box>
          ))}
        </Alert>
      )}
    </>
  );
}
