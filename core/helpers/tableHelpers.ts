import React from 'react';
import { Filter, OrderTable } from '../models/filterModel';

export const handleRequestSort = (
  event: React.MouseEvent<unknown>,
  property: string,
  order: OrderTable,
  orderBy: string,
  setOrder: React.Dispatch<React.SetStateAction<OrderTable>>,
  setOrderBy: React.Dispatch<React.SetStateAction<string>>,
  setFilter: React.Dispatch<React.SetStateAction<Filter>>
) => {
  const isAsc = orderBy === property && order === 'asc';
  setOrder(isAsc ? 'desc' : 'asc');
  setOrderBy(property);

  setFilter(prevFilter => ({
    ...prevFilter,
    orderBy: {
      [property]: isAsc ? 'desc' : 'asc',
    },
  }));
};

export const isSelected = <T extends string | number>(
  id: T,
  selected: readonly T[]
) => selected.includes(id);

export const handleSelectAllClick = <T extends string | number>(
  event: React.ChangeEvent<HTMLInputElement>,
  itemIds: readonly T[],
  setSelected: React.Dispatch<React.SetStateAction<readonly T[]>>
) => {
  if (event.target.checked) {
    setSelected(itemIds);
  } else {
    setSelected([]);
  }
};

export const handleChangePage = (
  event: unknown,
  newPage: number,
  setPage: React.Dispatch<React.SetStateAction<number>>
) => {
  setPage(newPage);
};

export const handleChangeRowsPerPage = (
  event: React.ChangeEvent<HTMLInputElement>,
  setRowsPerPage: React.Dispatch<React.SetStateAction<number>>,
  setPage: React.Dispatch<React.SetStateAction<number>>
) => {
  setRowsPerPage(parseInt(event.target.value, 10));
  setPage(0);
};

export const handleClick = <T extends string | number>(
  event: React.MouseEvent<unknown>,
  id: T,
  selected: readonly T[],
  setSelected: React.Dispatch<React.SetStateAction<readonly T[]>>
) => {
  const selectedIndex = selected.indexOf(id);
  let newSelected: readonly T[] = [];

  if (selectedIndex === -1) {
    newSelected = [...selected, id];
  } else if (selectedIndex === 0) {
    newSelected = selected.slice(1);
  } else if (selectedIndex === selected.length - 1) {
    newSelected = selected.slice(0, -1);
  } else if (selectedIndex > 0) {
    newSelected = [
      ...selected.slice(0, selectedIndex),
      ...selected.slice(selectedIndex + 1),
    ];
  }

  setSelected(newSelected);
};
