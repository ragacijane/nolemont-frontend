'use client';

import { useTranslation } from 'react-i18next';
import { Chip, Stack, Typography } from '@mui/material';
import { STATUS_CHIP_COLOR, STATUS_LABEL_KEYS } from '@/app/nolemont/constants';
import {
  InventoryItem,
  InventoryStatus,
  ToolSerialNumber,
} from '@/app/nolemont/types';
import {
  getPieceStatus,
  getStatusCounts,
} from '@/app/nolemont/utils/inventoryPieces';

const StatusChip = ({
  status,
  quantity,
}: {
  status: InventoryStatus;
  quantity?: number;
}) => {
  const { t } = useTranslation();
  const label = t(STATUS_LABEL_KEYS[status]);

  return (
    <Chip
      size="small"
      label={quantity === undefined ? label : `${label}: ${quantity}`}
      color={STATUS_CHIP_COLOR[status]}
    />
  );
};

export const PieceStatusChip = ({ piece }: { piece: ToolSerialNumber }) => (
  <StatusChip status={getPieceStatus(piece)} />
);

/** Pieces of one tool can have different statuses, so counts are shown. */
export default function StatusChips({ item }: { item: InventoryItem }) {
  const counts = getStatusCounts(item);
  if (counts.length === 0)
    return (
      <Typography component="span" color="text.disabled">
        —
      </Typography>
    );
  return (
    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
      {counts.map(({ status, quantity }) => (
        <StatusChip key={status} status={status} quantity={quantity} />
      ))}
    </Stack>
  );
}
