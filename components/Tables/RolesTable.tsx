'use client';

import React, { useCallback, useState } from 'react';
import { NotifiableError } from '@bugsnag/js';
import { getRolesFilter } from '@/core/api/roleApi';
import { Filter } from '@/core/models/filterModel';
import { RoleResponseDto } from '@/core/api-types';
import RolesToolbar from '@/components/Toolbar/RolesToolbar';
import RolesTableHead from '@/components/TableHead/RolesTableHead';
import BaseTable, {
  BaseTableRowRenderContext,
} from '@/components/Tables/BaseTable';
import RolesTableRow from '@/components/TableRows/RolesTableRow';
import Bugsnag from '../../bugsnag';

export default function RolesTable() {
  const [filter, setFilter] = useState<Filter>({
    skip: 0,
    take: 10,
    orderBy: {
      id: 'asc',
    },
  });

  const fetchData = useCallback(async (currentFilter: Filter) => {
    try {
      const response = await getRolesFilter(currentFilter);
      return response;
    } catch (error) {
      console.error('Error fetching roles data:', error);
      Bugsnag.notify(error as NotifiableError);
      return null;
    }
  }, []);

  const TableHeadComponent = () => <RolesTableHead />;

  const renderRoleRow = ({
    item,
    rowIndex,
    noData,
    isEmptyRow,
  }: BaseTableRowRenderContext<RoleResponseDto>) => {
    return (
      <RolesTableRow
        role={item}
        rowIndex={rowIndex}
        noData={noData}
        isEmptyRow={isEmptyRow}
      />
    );
  };

  return (
    <>
      <RolesToolbar
        setFilter={nextFilter =>
          setFilter(prev => ({
            ...prev,
            ...nextFilter,
            orderBy: nextFilter.orderBy ?? prev.orderBy ?? { id: 'asc' },
          }))
        }
        take={filter.take ?? 10}
      />

      <BaseTable<RoleResponseDto>
        TableHeadComponent={TableHeadComponent}
        fetchData={fetchData}
        filter={filter}
        setFilter={setFilter}
        colSpan={2}
        rowCount={filter.take ?? 10}
        renderTableRow={renderRoleRow}
      />
    </>
  );
}
