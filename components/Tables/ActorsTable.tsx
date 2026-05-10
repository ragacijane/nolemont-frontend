'use client';

import React, { useCallback, useState } from 'react';
import { ActorResponseDto } from '@/core/api-types';
import BaseTable, {
  BaseTableRowRenderContext,
} from '@/components/Tables/BaseTable';
import ActorsToolbar from '@/components/Toolbar/ActorsToolbar';
import ActorsTableHead from '@/components/TableHead/ActorsTableHead';
import ActorsTableRow from '@/components/TableRows/ActorsTableRow';
import { filterActors } from '@/core/api/actorsApi';
import { handleClick, isSelected } from '@/core/helpers/tableHelpers';
import { ActorTableFilter } from '@/core/models/filterModel';

export default function ActorsTable() {
  const [selected, setSelected] = useState<readonly string[]>([]);

  const [filter, setFilter] = useState<ActorTableFilter>({
    skip: 0,
    take: 10,
    orderBy: {
      name: 'asc',
    },
  });

  const fetchData = useCallback(async (currentFilter: ActorTableFilter) => {
    const response = await filterActors(currentFilter);
    return response;
  }, []);

  const handleDataLoaded = useCallback(
    (items: ActorResponseDto[]) => {
      setSelected(prevSelected =>
        prevSelected.filter(selectedActor =>
          items.some(actor => actor.id === selectedActor)
        )
      );
    },
    []
  );

  const TableHeadComponent = () => <ActorsTableHead />;

  const renderActorRow = ({
    item,
    rowIndex,
    noData,
    isEmptyRow,
  }: BaseTableRowRenderContext<ActorResponseDto>) => {
    return (
      <ActorsTableRow
        actor={item}
        rowIndex={rowIndex}
        noData={noData}
        isEmptyRow={isEmptyRow}
        isSelected={item ? isSelected(item.id, selected) : false}
        onCheckboxClick={(event, actorId) =>
          handleClick(event, actorId, selected, setSelected)
        }
      />
    );
  };

  return (
    <>
      <ActorsToolbar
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

      <BaseTable<ActorResponseDto, ActorTableFilter>
        TableHeadComponent={TableHeadComponent}
        fetchData={fetchData}
        filter={filter}
        setFilter={setFilter}
        colSpan={6}
        rowCount={filter.take ?? 10}
        renderTableRow={renderActorRow}
        onDataLoaded={handleDataLoaded}
      />
    </>
  );
}
