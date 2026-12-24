'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { PieceStatusChip } from '@/app/nolemont/components/StatusChips';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
import ArticleThumbnail from '@/app/nolemont/components/ArticleThumbnail';
import { InventoryItem, getInventoryQuantity } from '@/app/nolemont/types';

interface ArticleQuickDetailsProps {
  item: InventoryItem;
  locationNames: Map<string, string>;
  categoryName?: string;
  /** Left out when the user may not change the image. */
  onItemChanged?: (item: InventoryItem) => void;
}

/** Quick view under a row: image | description | distribution by location. */
export default function ArticleQuickDetails({
  item,
  locationNames,
  categoryName,
  onItemChanged,
}: ArticleQuickDetailsProps) {
  const { t } = useTranslation();
  const total = getInventoryQuantity(item);
  // The total is the sum of the distribution, so pieces at an unknown location
  // get their own row instead of disappearing from the sum.
  const allocations = useMemo(
    () =>
      item.allocations
        .filter(allocation => allocation.quantity > 0)
        .map(allocation => ({
          ...allocation,
          name: locationNames.get(allocation.locationId) ?? t('sites.unknown'),
        }))
        .sort(
          (first, second) =>
            second.quantity - first.quantity ||
            first.name.localeCompare(second.name, 'sr')
        ),
    [item.allocations, locationNames, t]
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: 'auto minmax(0, 1fr) minmax(260px, 340px)',
        },
        gap: { xs: 2, md: 3 },
        p: 2.5,
      }}
    >
      <ArticleThumbnail item={item} onChanged={onItemChanged} />

      <Stack spacing={1.5} sx={{ minWidth: 0 }}>
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            {t('common.description')}
          </Typography>
          {item.description?.trim() ? (
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {item.description}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.disabled">
              {t('tools.no_description')}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {categoryName && (
            <Chip size="small" variant="outlined" label={categoryName} />
          )}
        </Stack>
      </Stack>

      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {t('tools.sites_and_warehouse')}
        </Typography>
        {allocations.length === 0 ? (
          <Typography variant="body2" color="text.disabled">
            {t('tools.no_pieces')}
          </Typography>
        ) : (
          <Stack spacing={0.5} sx={{ mt: 0.5 }}>
            {allocations.map(allocation => (
              <Box key={allocation.locationId}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Typography variant="body2">{allocation.name}</Typography>
                  <Typography variant="body2">{allocation.quantity}</Typography>
                </Stack>
                {item.serialNumbers
                  .filter(piece => piece.locationId === allocation.locationId)
                  .map(piece => (
                    <Stack
                      key={piece.id}
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{ pl: 1.5 }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {t('pieces.serial_number_short')} {piece.serialNumber}
                      </Typography>
                      {piece.status !== 'AVAILABLE' && (
                        <PieceStatusChip piece={piece} />
                      )}
                    </Stack>
                  ))}
              </Box>
            ))}
            <Divider />
            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <Typography variant="body2" fontWeight={700}>
                {t('common.total')}
              </Typography>
              <Typography variant="body2" fontWeight={700}>
                {total}
              </Typography>
            </Stack>
          </Stack>
        )}
      </Box>
    </Box>
  );
}
