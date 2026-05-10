'use client';

import React, { useCallback } from 'react';
import { ProductResponseDto } from '@/core/api-types';
import BaseTable, {
  BaseTableRowRenderContext,
} from '@/components/Tables/BaseTable';
import ProductsTableHead from '@/components/TableHead/ProductsTableHead';
import ProductsTableRow from '@/components/TableRows/ProductsTableRow';
import ProductsToolbar from '@/components/Toolbar/ProductsToolbar';
import { filterProducts } from '@/core/api/productsApi';
import { ProductTableFilter } from '@/core/models/filterModel';

export default function ProductsTable() {
  const [filter, setFilter] = React.useState<ProductTableFilter>({
    skip: 0,
    take: 10,
    orderBy: {
      name: 'asc',
    },
  });

  const fetchData = useCallback(async (currentFilter: ProductTableFilter) => {
    const response = await filterProducts(currentFilter);
    return response;
  }, []);

  const TableHeadComponent = () => <ProductsTableHead />;

  const renderProductRow = ({
    item,
    rowIndex,
    noData,
    isEmptyRow,
    isLoadingRow,
  }: BaseTableRowRenderContext<ProductResponseDto>) => {
    return (
      <ProductsTableRow
        product={item}
        rowIndex={rowIndex}
        noData={noData}
        isEmptyRow={isEmptyRow}
        isLoadingRow={isLoadingRow}
      />
    );
  };

  return (
    <>
      <ProductsToolbar
        setFilter={nextFilter =>
          setFilter(prev => ({
            ...prev,
            ...nextFilter,
            orderBy: nextFilter.orderBy ?? prev.orderBy ?? { name: 'asc' },
          }))
        }
        filter={filter}
        skip={filter.skip ?? 0}
        take={filter.take ?? 10}
      />

      <BaseTable<ProductResponseDto, ProductTableFilter>
        TableHeadComponent={TableHeadComponent}
        fetchData={fetchData}
        filter={filter}
        setFilter={setFilter}
        colSpan={5}
        rowCount={filter.take ?? 10}
        renderTableRow={renderProductRow}
        minWidth={720}
      />
    </>
  );
}
