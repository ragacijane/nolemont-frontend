'use client';

import {
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import {
  CATEGORY_LABELS,
  CATEGORY_CHIP_COLOR,
  INVENTORY_HEADERS,
  STATUS_LABELS,
  STATUS_CHIP_COLOR,
} from '@/app/nolemont/constants';
import { InventoryRow } from '@/app/nolemont/types/inventory';

interface InventoryTableProps {
  rows: InventoryRow[];
  totalCount: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (_event: unknown, nextPage: number) => void;
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const formatPurchaseDate = (value: string) =>
  new Intl.DateTimeFormat('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));

export default function InventoryTable({
  rows,
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}: InventoryTableProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: theme => `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
      }}
    >
      <TableContainer>
        <Table sx={{ minWidth: 1180 }}>
          <TableHead>
            <TableRow>
              {INVENTORY_HEADERS.map(header => (
                <TableCell
                  key={header.key}
                  align={header.align ?? 'left'}
                  sx={{
                    minWidth: header.minWidth,
                    fontWeight: 700,
                    color: 'text.secondary',
                    bgcolor: 'grey.50',
                  }}
                >
                  {header.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={INVENTORY_HEADERS.length} sx={{ py: 8 }}>
                  <Typography align="center" variant="subtitle1" fontWeight={600}>
                    Nema rezultata za izabrane filtere
                  </Typography>
                  <Typography
                    align="center"
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Probajte drugu pretragu ili proširite filtere.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map(row => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    '&:last-child td, &:last-child th': { borderBottom: 0 },
                  }}
                >
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {row.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {row.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={CATEGORY_LABELS[row.category]}
                      color={CATEGORY_CHIP_COLOR[row.category]}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">{row.quantity}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>{formatPurchaseDate(row.purchaseDate)}</TableCell>
                  <TableCell>{row.vendor}</TableCell>
                  <TableCell>{row.invoiceNumber}</TableCell>
                  <TableCell>{row.serialNumber}</TableCell>
                  <TableCell>
                    <Chip
                      label={STATUS_LABELS[row.status]}
                      color={STATUS_CHIP_COLOR[row.status]}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 25]}
      />
    </Paper>
  );
}
