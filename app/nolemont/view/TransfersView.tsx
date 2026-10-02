'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import TransferDialog from '@/app/nolemont/components/TransferDialog';
import { nolemontApi } from '@/app/nolemont/api';
import {
  ArticleTransfer,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';

export default function TransfersView() {
  const [transfers, setTransfers] = useState<ArticleTransfer[]>([]);
  const [articles, setArticles] = useState<InventoryItem[]>([]);
  const [locations, setLocations] = useState<InventoryLocation[]>([]);
  const [search, setSearch] = useState('');
  const [locationId, setLocationId] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [transferRows, articleRows, locationRows] = await Promise.all([
        nolemontApi.transfers.list({ search, locationId, dateFrom, dateTo }),
        nolemontApi.inventory.listAll(),
        nolemontApi.locations.list(),
      ]);
      setTransfers(transferRows);
      setArticles(articleRows);
      setLocations(locationRows);
    } catch {
      setError('Premeštaji trenutno nisu dostupni.');
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, locationId, search]);
  useEffect(() => {
    load();
  }, [load]);
  const articleMap = useMemo(
    () => new Map(articles.map(item => [item.id, item])),
    [articles]
  );
  const locationMap = useMemo(
    () => new Map(locations.map(item => [item.id, item.name])),
    [locations]
  );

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
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Premeštaji
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Istorija kretanja artikala između lokacija.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => setDialogOpen(true)}
          >
            Novo premeštanje
          </Button>
        </Stack>
        {error && <Alert severity="error">{error}</Alert>}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder="Artikal, model ili napomena"
              value={search}
              onChange={event => setSearch(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="Lokacija"
              value={locationId}
              onChange={event => setLocationId(event.target.value)}
              sx={{ minWidth: 220 }}
            >
              <MenuItem value="All">Sve lokacije</MenuItem>
              {locations.map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Od datuma"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={dateFrom}
              onChange={event => setDateFrom(event.target.value)}
            />
            <TextField
              label="Do datuma"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={dateTo}
              onChange={event => setDateTo(event.target.value)}
            />
          </Stack>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow>
                    {[
                      'Datum',
                      'Artikal',
                      'Model',
                      'Sa lokacije',
                      'Na lokaciju',
                      'Količina',
                      'Izvršio',
                      'Napomena',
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
                  {transfers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                        Nema evidentiranih premeštaja.
                      </TableCell>
                    </TableRow>
                  ) : (
                    transfers.map(transfer => {
                      const article = articleMap.get(transfer.articleId);
                      return (
                        <TableRow key={transfer.id} hover>
                          <TableCell>{transfer.date}</TableCell>
                          <TableCell>
                            {article?.name ?? transfer.articleId}
                          </TableCell>
                          <TableCell>{article?.modelNumber || '—'}</TableCell>
                          <TableCell>
                            {locationMap.get(transfer.fromLocationId) ??
                              'Nepoznata'}
                          </TableCell>
                          <TableCell>
                            {locationMap.get(transfer.toLocationId) ??
                              'Nepoznata'}
                          </TableCell>
                          <TableCell>{transfer.quantity}</TableCell>
                          <TableCell>{transfer.createdBy}</TableCell>
                          <TableCell>{transfer.note || '—'}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Stack>
      <TransferDialog
        open={dialogOpen}
        articles={articles}
        locations={locations}
        onClose={() => setDialogOpen(false)}
        onCompleted={load}
      />
    </Box>
  );
}
