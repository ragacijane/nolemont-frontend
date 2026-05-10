import {
  handleChangePage,
  handleChangeRowsPerPage,
  handleClick,
  handleRequestSort,
  handleSelectAllClick,
  isSelected,
} from '../tableHelpers';
import { Filter, OrderTable } from '../../models/filterModel';

describe('tableHelpers', () => {
  it('checks whether an item is selected', () => {
    expect(isSelected(2, [1, 2, 3])).toBe(true);
    expect(isSelected('missing', ['first', 'second'])).toBe(false);
  });

  it('selects or clears all rows based on checkbox state', () => {
    const setSelected = jest.fn();

    handleSelectAllClick(
      { target: { checked: true } } as React.ChangeEvent<HTMLInputElement>,
      [1, 2, 3],
      setSelected
    );
    expect(setSelected).toHaveBeenCalledWith([1, 2, 3]);

    handleSelectAllClick(
      { target: { checked: false } } as React.ChangeEvent<HTMLInputElement>,
      [1, 2, 3],
      setSelected
    );
    expect(setSelected).toHaveBeenLastCalledWith([]);
  });

  it('changes page', () => {
    const setPage = jest.fn();

    handleChangePage({}, 3, setPage);

    expect(setPage).toHaveBeenCalledWith(3);
  });

  it('changes rows per page and resets page', () => {
    const setRowsPerPage = jest.fn();
    const setPage = jest.fn();

    handleChangeRowsPerPage(
      { target: { value: '25' } } as React.ChangeEvent<HTMLInputElement>,
      setRowsPerPage,
      setPage
    );

    expect(setRowsPerPage).toHaveBeenCalledWith(25);
    expect(setPage).toHaveBeenCalledWith(0);
  });

  it('adds a row to the current selection', () => {
    const setSelected = jest.fn();

    handleClick({} as React.MouseEvent<unknown>, 3, [1, 2], setSelected);

    expect(setSelected).toHaveBeenCalledWith([1, 2, 3]);
  });

  it.each([
    { current: [1, 2, 3], id: 1, expected: [2, 3] },
    { current: [1, 2, 3], id: 3, expected: [1, 2] },
    { current: [1, 2, 3], id: 2, expected: [1, 3] },
  ])('removes a selected row', ({ current, id, expected }) => {
    const setSelected = jest.fn();

    handleClick({} as React.MouseEvent<unknown>, id, current, setSelected);

    expect(setSelected).toHaveBeenCalledWith(expected);
  });

  it('sets ascending sort for a new column', () => {
    const setOrder = jest.fn();
    const setOrderBy = jest.fn();
    const setFilter = jest.fn();

    handleRequestSort(
      {} as React.MouseEvent<unknown>,
      'name',
      'desc',
      'createdAt',
      setOrder,
      setOrderBy,
      setFilter
    );

    expect(setOrder).toHaveBeenCalledWith('asc');
    expect(setOrderBy).toHaveBeenCalledWith('name');
    expect(setFilter).toHaveBeenCalledTimes(1);

    const updateFilter = setFilter.mock.calls[0][0] as (
      filter: Filter
    ) => Filter;

    expect(updateFilter({ take: 10 })).toEqual({
      take: 10,
      orderBy: {
        name: 'asc',
      },
    });
  });

  it('toggles ascending sort to descending for the same column', () => {
    const setOrder = jest.fn();
    const setOrderBy = jest.fn();
    const setFilter = jest.fn();

    handleRequestSort(
      {} as React.MouseEvent<unknown>,
      'name',
      'asc' as OrderTable,
      'name',
      setOrder,
      setOrderBy,
      setFilter
    );

    expect(setOrder).toHaveBeenCalledWith('desc');
    expect(setOrderBy).toHaveBeenCalledWith('name');

    const updateFilter = setFilter.mock.calls[0][0] as (
      filter: Filter
    ) => Filter;

    expect(updateFilter({ skip: 20 })).toEqual({
      skip: 20,
      orderBy: {
        name: 'desc',
      },
    });
  });
});
