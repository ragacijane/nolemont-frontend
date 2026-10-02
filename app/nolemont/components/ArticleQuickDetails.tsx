'use client';

import { useMemo } from 'react';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
import ArticleThumbnail from '@/app/nolemont/components/ArticleThumbnail';
import { InventoryItem, getInventoryQuantity } from '@/app/nolemont/types';

interface ArticleQuickDetailsProps {
  item: InventoryItem;
  locationNames: Map<string, string>;
  categoryName?: string;
  onItemChanged: (item: InventoryItem) => void;
}

/** Brzi pregled ispod reda: slika | opis | raspodela po lokacijama. */
export default function ArticleQuickDetails({
  item,
  locationNames,
  categoryName,
  onItemChanged,
}: ArticleQuickDetailsProps) {
  const total = getInventoryQuantity(item);
  // Ukupno je zbir raspodele, pa se komadi na obrisanoj/nepoznatoj lokaciji
  // prikazuju pod svojim redom umesto da nestanu iz zbira.
  const allocations = useMemo(
    () =>
      item.allocations
        .filter(allocation => allocation.quantity > 0)
        .map(allocation => ({
          ...allocation,
          name:
            locationNames.get(allocation.locationId) ?? 'Nepoznata lokacija',
        }))
        .sort(
          (first, second) =>
            second.quantity - first.quantity ||
            first.name.localeCompare(second.name, 'sr')
        ),
    [item.allocations, locationNames]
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
            Opis
          </Typography>
          {item.description?.trim() ? (
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {item.description}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.disabled">
              Nema unetog opisa.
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
          Lokacije
        </Typography>
        {allocations.length === 0 ? (
          <Typography variant="body2" color="text.disabled">
            Artikal nije raspoređen ni na jednu lokaciju.
          </Typography>
        ) : (
          <Stack spacing={0.5} sx={{ mt: 0.5 }}>
            {allocations.map(allocation => (
              <Stack
                key={allocation.locationId}
                direction="row"
                justifyContent="space-between"
                spacing={2}
              >
                <Typography variant="body2">{allocation.name}</Typography>
                <Typography variant="body2">{allocation.quantity}</Typography>
              </Stack>
            ))}
            <Divider />
            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <Typography variant="body2" fontWeight={700}>
                Ukupno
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
