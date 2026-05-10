'use client';

import React, { useCallback } from 'react';
import BaseTable, {
  BaseTableRowRenderContext,
} from '@/components/Tables/BaseTable';
import PassportsTableHead from '@/components/TableHead/PassportsTableHead';
import PassportsTableRow from '@/components/TableRows/PassportsTableRow';
import PassportsToolbar from '@/components/Toolbar/PassportsToolbar';
import { filterPassports } from '@/core/api/passportsApi';
import {
  PassportResponseDto,
  PassportTableFilter,
} from '@/core/models/passportModel';

export default function PassportsTable() {
  const [filter, setFilter] = React.useState<PassportTableFilter>({
    skip: 0,
    take: 10,
    orderBy: {
      passportId: 'asc',
    },
  });

  const fetchData = useCallback(async (currentFilter: PassportTableFilter) => {
    const response = await filterPassports(currentFilter);
    return response;
  }, []);

  const TableHeadComponent = () => <PassportsTableHead />;

  const renderPassportRow = ({
    item,
    rowIndex,
    noData,
    isEmptyRow,
    isLoadingRow,
  }: BaseTableRowRenderContext<PassportResponseDto>) => {
    return (
      <PassportsTableRow
        passport={item}
        rowIndex={rowIndex}
        noData={noData}
        isEmptyRow={isEmptyRow}
        isLoadingRow={isLoadingRow}
      />
    );
  };

  return (
    <>
      <PassportsToolbar
        setFilter={nextFilter =>
          setFilter(prev => ({
            ...prev,
            ...nextFilter,
            orderBy: nextFilter.orderBy ?? prev.orderBy ?? { passportId: 'asc' },
          }))
        }
        filter={filter}
        skip={filter.skip ?? 0}
        take={filter.take ?? 10}
      />

      <BaseTable<PassportResponseDto, PassportTableFilter>
        TableHeadComponent={TableHeadComponent}
        fetchData={fetchData}
        filter={filter}
        setFilter={setFilter}
        colSpan={7}
        rowCount={filter.take ?? 10}
        renderTableRow={renderPassportRow}
        minWidth={1100}
      />
    </>
  );
}
