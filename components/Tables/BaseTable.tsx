'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TablePagination,
  TableRow,
} from '@mui/material';
import { Filter } from '@/core/models/filterModel';

export type BaseTableFetchResult<T> =
  | T[]
  | {
      data?: T[];
      totalCount?: number;
    }
  | null
  | undefined;

export type BaseTableFetchFn<T, F extends Filter = Filter> = (
  filter: F
) => Promise<BaseTableFetchResult<T>>;

export interface BaseTableRowRenderContext<T> {
  item?: T;
  rowIndex: number;
  isEmptyRow?: boolean;
  noData?: boolean;
  isLoadingRow?: boolean;
}

export interface BaseTableProps<T, F extends Filter = Filter> {
  TableHeadComponent: React.ComponentType;
  fetchData: BaseTableFetchFn<T, F>;
  filter: F;
  setFilter: React.Dispatch<React.SetStateAction<F>>;
  renderTableRow: (context: BaseTableRowRenderContext<T>) => React.ReactNode;
  colSpan: number;
  minWidth?: number;
  rowCount?: number;
  enabled?: boolean;
  deps?: React.DependencyList;
  showPagination?: boolean;
  rowsPerPageOptions?: number[];
  containerClassName?: string;
  onDataLoaded?: (items: T[], totalCount: number) => void;
}

export default function BaseTable<T, F extends Filter = Filter>({
  TableHeadComponent,
  fetchData,
  filter,
  setFilter,
  renderTableRow,
  colSpan,
  minWidth = 860,
  rowCount = 10,
  enabled = true,
  deps = [],
  showPagination = true,
  rowsPerPageOptions = [5, 10, 25],
  containerClassName = 'flex flex-col gap-4 w-full',
  onDataLoaded,
}: BaseTableProps<T, F>) {
  const [items, setItems] = useState<T[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const take = useMemo(() => filter.take ?? rowCount, [filter.take, rowCount]);
  const skip = filter.skip ?? 0;
  const page = Math.floor(skip / take);
  const loadingRowsCount = take;

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const response = await fetchData(filter);

        if (Array.isArray(response)) {
          setItems(response);
          setTotalCount(response.length);
          onDataLoaded?.(response, response.length);
          return;
        }

        const data = response?.data ?? [];
        const count = response?.totalCount ?? data.length;

        setItems(data);
        setTotalCount(count);
        onDataLoaded?.(data, count);
      } catch (error) {
        console.error('Failed to fetch table data:', error);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [enabled, fetchData, filter, onDataLoaded, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps

  const emptyRowsCount =
    items.length === 0
      ? Math.max(take - 1, 0)
      : Math.max(take - items.length, 0);

  const emptyRowsStartIndex = items.length === 0 ? 1 : items.length;

  const handleChangePage = (_event: unknown, newPage: number) => {
    setFilter(prev => ({
      ...prev,
      skip: newPage * take,
      take,
    }));
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newTake = parseInt(event.target.value, 10);

    setFilter(prev => ({
      ...prev,
      skip: 0,
      take: newTake,
    }));
  };

  return (
    <div className={containerClassName}>
      <div className="overflow-x-auto">
        <Table
          sx={{
            minWidth,
            '& .MuiTableRow-root > :first-of-type': {
              pl: 2,
            },
          }}
        >
          <TableHeadComponent />
          <TableBody>
            {loading ? (
              Array.from({ length: loadingRowsCount }).map((_, index) => (
                <React.Fragment key={`base-loading-row-${index}`}>
                  {renderTableRow({
                    rowIndex: index,
                    isLoadingRow: true,
                  })}
                </React.Fragment>
              ))
            ) : (
              <>
                {items.length === 0
                  ? renderTableRow({ rowIndex: 0, noData: true })
                  : items.map((item, index) => (
                      <React.Fragment key={`base-row-${index}`}>
                        {renderTableRow({ item, rowIndex: index })}
                      </React.Fragment>
                    ))}

                {Array.from({ length: emptyRowsCount }).map((_, index) => (
                  <React.Fragment key={`base-empty-row-${index}`}>
                    {renderTableRow({
                      rowIndex: emptyRowsStartIndex + index,
                      isEmptyRow: true,
                    })}
                  </React.Fragment>
                ))}
              </>
            )}
          </TableBody>
        </Table>

        {showPagination && (
          <TablePagination
            rowsPerPageOptions={rowsPerPageOptions}
            component="div"
            count={totalCount}
            rowsPerPage={take}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        )}
      </div>
    </div>
  );
}
