'use client';

import { useTranslation } from 'react-i18next';
import { KeyboardEvent } from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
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
import StatusChips from '@/app/nolemont/components/StatusChips';
import {
  TableActionsCell,
  TableActionsHeadCell,
  TableIconButton,
} from '@/app/nolemont/components/TableActions';
import { getToolOptionName } from '@/app/nolemont/utils/toolCatalog';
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
  /** At most one row is expanded at a time. */
  expandedArticleId: string | null;
  onToggleExpand: (id: string) => void;
  onPageChange: (_event: unknown, nextPage: number) => void;
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onView: (id: string) => void;
  /** Actions the user has no permission for are left out. */
  onEdit?: (id: string) => void;
  onMove?: (id: string) => void;
  onDelete?: (item: InventoryItem) => void;
  onItemChanged?: (item: InventoryItem) => void;
}

const headCellSx = {
  fontWeight: 700,
  color: 'text.secondary',
  bgcolor: 'grey.50',
};

// Narrow column for the expand/collapse chevron, without a header.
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
  const { t } = useTranslation();
  // Code, brand and type have lower priority and are hidden on narrow screens.
  const wide = useMediaQuery('(min-width:900px)');
  const columnCount = wide ? 9 : 6;
  const categoryNames = new Map(categories.map(item => [item.id, item.name]));
  const locationNames = new Map(locations.map(item => [item.id, item.name]));

  const handleRowKeyDown = (event: KeyboardEvent, id: string) => {
    // Only keys on the row itself; actions inside the row do not expand it.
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
                aria-label={t('common.details')}
                sx={{ ...expandCellSx, bgcolor: 'grey.50' }}
              />
              {wide && (
                <TableCell sx={headCellSx}>{t('common.code')}</TableCell>
              )}
              <TableCell sx={headCellSx}>{t('tools.tool')}</TableCell>
              {wide && (
                <TableCell sx={headCellSx}>{t('tools.brand')}</TableCell>
              )}
              <TableCell sx={headCellSx}>{t('tools.model')}</TableCell>
              {wide && <TableCell sx={headCellSx}>{t('tools.type')}</TableCell>}
              <TableCell sx={headCellSx}>{t('common.quantity')}</TableCell>
              <TableCell sx={headCellSx}>{t('common.status')}</TableCell>
              <TableActionsHeadCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount} sx={{ py: 8 }}>
                  <Typography align="center" fontWeight={600}>
                    {t('tools.no_results')}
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
                        {row.code}
                      </TableCell>
                    )}
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {row.name}
                      </Typography>
                      {!wide && (
                        <Typography variant="caption" color="text.secondary">
                          {[row.code, row.brand].filter(Boolean).join(' · ')}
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
                      <StatusChips item={row} />
                    </TableCell>
                    <TableActionsCell>
                      <TableIconButton
                        label={t('common.view')}
                        icon={VisibilityOutlinedIcon}
                        onClick={() => onView(row.id)}
                      />
                      {onEdit && (
                        <TableIconButton
                          label={t('common.edit')}
                          icon={EditOutlinedIcon}
                          onClick={() => onEdit(row.id)}
                        />
                      )}
                      {onMove && (
                        <TableIconButton
                          label={t('transfers.move')}
                          icon={SwapHorizRoundedIcon}
                          onClick={() => onMove(row.id)}
                        />
                      )}
                      {onDelete && (
                        <TableIconButton
                          label={t('common.delete')}
                          icon={DeleteOutlineRoundedIcon}
                          color="error"
                          onClick={() => onDelete(row)}
                        />
                      )}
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
        labelRowsPerPage={t('common.rows_per_page')}
        labelDisplayedRows={({ from, to, count }) =>
          t('common.displayed_rows', { from, to, total: count })
        }
        getItemAriaLabel={type =>
          type === 'previous'
            ? t('common.previous_page')
            : t('common.next_page')
        }
      />
    </Paper>
  );
}
