'use client';

import { KeyboardEvent } from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Chip,
  Collapse,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useMediaQuery,
} from '@mui/material';
import ArticleQuickDetails from '@/app/nolemont/components/ArticleQuickDetails';
import { STATUS_CHIP_COLOR, STATUS_LABELS } from '@/app/nolemont/constants';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { getToolOptionName } from '@/app/nolemont/data/toolCatalogConfiguration';
import {
  InventoryCategory,
  InventoryItem,
  InventoryLocation,
  ToolCatalogConfig,
  getInventoryQuantity,
} from '@/app/nolemont/types';

interface InventoryTableProps {
  rows: InventoryItem[];
  categories: InventoryCategory[];
  locations: InventoryLocation[];
  config: ToolCatalogConfig;
  totalCount: number;
  page: number;
  rowsPerPage: number;
  /** Najviše jedan otvoren red u datom trenutku. */
  expandedArticleId: string | null;
  onToggleExpand: (id: string) => void;
  onPageChange: (_event: unknown, nextPage: number) => void;
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onMove: (id: string) => void;
  onDelete: (item: InventoryItem) => void;
  onItemChanged: (item: InventoryItem) => void;
}

const headCellSx = {
  fontWeight: 700,
  color: 'text.secondary',
  bgcolor: 'grey.50',
};

// Uska kolona samo za chevron (indikator expand/collapse), bez zaglavlja.
const expandCellSx = { width: 40, pl: 2, pr: 0 };

const Empty = () => (
  <Typography component="span" color="text.disabled">
    —
  </Typography>
);

export default function InventoryTable({
  rows,
  categories,
  locations,
  config,
  totalCount,
  page,
  rowsPerPage,
  expandedArticleId,
  onToggleExpand,
  onPageChange,
  onRowsPerPageChange,
  onView,
  onEdit,
  onMove,
  onDelete,
  onItemChanged,
}: InventoryTableProps) {
  // ID, brend i tip su niži prioritet i skrivaju se na užim ekranima.
  const wide = useMediaQuery('(min-width:900px)');
  const columnCount = wide ? 9 : 6;
  const categoryNames = new Map(categories.map(item => [item.id, item.name]));
  const locationNames = new Map(locations.map(item => [item.id, item.name]));

  const handleRowKeyDown = (event: KeyboardEvent, id: string) => {
    // Samo tastatura na samom redu; akcije unutar reda ne otvaraju detalje.
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggleExpand(id);
    }
  };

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
        <Table sx={{ minWidth: wide ? 980 : 660 }}>
          <TableHead>
            <TableRow>
              <TableCell
                aria-label="Detalji"
                sx={{ ...expandCellSx, bgcolor: 'grey.50' }}
              />
              {wide && <TableCell sx={headCellSx}>ID</TableCell>}
              <TableCell sx={headCellSx}>Artikal</TableCell>
              {wide && <TableCell sx={headCellSx}>Brend</TableCell>}
              <TableCell sx={headCellSx}>Model</TableCell>
              {wide && <TableCell sx={headCellSx}>Tip</TableCell>}
              <TableCell sx={headCellSx}>Količina</TableCell>
              <TableCell sx={headCellSx}>Status</TableCell>
              <TableActionsHeadCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount} sx={{ py: 8 }}>
                  <Typography align="center" fontWeight={600}>
                    Nema rezultata za izabrane filtere
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.flatMap(row => {
                const expanded = row.id === expandedArticleId;
                return [
                  <TableRow
                    key={row.id}
                    hover
                    tabIndex={0}
                    aria-expanded={expanded}
                    onClick={() => onToggleExpand(row.id)}
                    onKeyDown={event => handleRowKeyDown(event, row.id)}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: expanded ? 'grey.50' : undefined,
                      '&:focus-visible': {
                        outline: theme =>
                          `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: -2,
                      },
                    }}
                  >
                    <TableCell sx={expandCellSx}>
                      {expanded ? (
                        <KeyboardArrowDownRoundedIcon
                          fontSize="small"
                          color="action"
                          sx={{ display: 'block' }}
                        />
                      ) : (
                        <ChevronRightRoundedIcon
                          fontSize="small"
                          color="action"
                          sx={{ display: 'block' }}
                        />
                      )}
                    </TableCell>
                    {wide && (
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {row.id}
                      </TableCell>
                    )}
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {row.name}
                      </Typography>
                      {!wide && (
                        <Typography variant="caption" color="text.secondary">
                          {[row.id, row.brand].filter(Boolean).join(' · ')}
                        </Typography>
                      )}
                    </TableCell>
                    {wide && <TableCell>{row.brand || <Empty />}</TableCell>}
                    <TableCell>{row.modelNumber || <Empty />}</TableCell>
                    {wide && (
                      <TableCell>
                        {row.toolTypeId ? (
                          getToolOptionName(config.types, row.toolTypeId)
                        ) : (
                          <Empty />
                        )}
                      </TableCell>
                    )}
                    <TableCell>{getInventoryQuantity(row)}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={STATUS_LABELS[row.status]}
                        color={STATUS_CHIP_COLOR[row.status]}
                      />
                    </TableCell>
                    <TableActionsCell>
                      <TableIconButton
                        label="Pregledaj"
                        icon={VisibilityOutlinedIcon}
                        onClick={() => onView(row.id)}
                      />
                      <TableIconButton
                        label="Izmeni"
                        icon={EditOutlinedIcon}
                        onClick={() => onEdit(row.id)}
                      />
                      <TableIconButton
                        label="Premesti"
                        icon={SwapHorizRoundedIcon}
                        onClick={() => onMove(row.id)}
                      />
                      <TableIconButton
                        label="Obriši"
                        icon={DeleteOutlineRoundedIcon}
                        color="error"
                        onClick={() => onDelete(row)}
                      />
                    </TableActionsCell>
                  </TableRow>,
                  expanded && (
                    <TableRow key={`${row.id}-details`}>
                      <TableCell
                        colSpan={columnCount}
                        sx={{ p: 0, bgcolor: 'grey.50' }}
                      >
                        <Collapse in appear>
                          <ArticleQuickDetails
                            item={row}
                            locationNames={locationNames}
                            categoryName={categoryNames.get(row.categoryId)}
                            onItemChanged={onItemChanged}
                          />
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  ),
                ];
              })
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
