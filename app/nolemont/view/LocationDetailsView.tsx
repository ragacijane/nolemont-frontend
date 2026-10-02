'use client';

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

export default function LocationDetailsView({
  locationId,
}: {
  locationId: string;
}) {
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
      .catch(() => setError('Lokacija trenutno nije dostupna.'))
      .finally(() => setLoading(false));
  }, [locationId]);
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
    return <Alert severity="error">{error ?? 'Lokacija ne postoji.'}</Alert>;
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
          onClick={() => router.push('/nolemont/locations')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Nazad na lokacije
        </Button>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Lokacija: {location.name}
          </Typography>
          <Typography color="text.secondary">Šifra: {location.code}</Typography>
        </Box>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Podaci o lokaciji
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
              ['Glavna osoba', location.primaryContact || '—'],
              ['Datum otvaranja', location.openedAt || '—'],
              ['Adresa', location.address || '—'],
              ['Ukupan broj alata', String(total)],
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
              Alati na lokaciji
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                {['Naziv', 'Brend', 'Model', 'Interna oznaka', 'Količina'].map(
                  label => (
                    <TableCell
                      key={label}
                      sx={{ fontWeight: 700, bgcolor: 'grey.50' }}
                    >
                      {label}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {articles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                    Na lokaciji nema alata.
                  </TableCell>
                </TableRow>
              ) : (
                articles.map(article => (
                  <TableRow key={article.id} hover>
                    <TableCell>
                      <Link
                        component="button"
                        underline="hover"
                        onClick={() =>
                          router.push(
                            `/nolemont/tools/${encodeURIComponent(article.id)}`
                          )
                        }
                      >
                        {article.name}
                      </Link>
                    </TableCell>
                    <TableCell>{article.brand || '—'}</TableCell>
                    <TableCell>{article.modelNumber || '—'}</TableCell>
                    <TableCell>{article.id}</TableCell>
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
