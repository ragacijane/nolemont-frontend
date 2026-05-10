import Bugsnag from '../../../bugsnag';
import { FilterOperator } from '../../enums/filterOperatorEnum';
import { filterData } from '../filterHelpers';
import { FilterExtended } from '../../models/filterModel';

jest.mock('../../../bugsnag', () => ({
  __esModule: true,
  default: {
    notify: jest.fn(),
  },
}));

describe('filterData', () => {
  it('builds paginated filter payloads from non-empty filters', () => {
    const filters: FilterExtended[] = [
      {
        columnName: 'name',
        columnValue: 'test',
        operator: FilterOperator.LK,
      },
      {
        columnName: 'status',
        columnValue: '',
        operator: FilterOperator.EQ,
      },
      {
        columnName: 'isActive',
        columnValue: true,
        operator: FilterOperator.EQ,
      },
    ];

    expect(filterData(10, 20, filters, { actor: true })).toEqual({
      skip: 10,
      take: 20,
      general: {
        name: {
          value: 'test',
          operator: FilterOperator.LK,
        },
        isActive: {
          value: true,
          operator: FilterOperator.EQ,
        },
      },
      include: {
        actor: true,
      },
    });
  });

  it('uses an empty include object when include is omitted', () => {
    expect(filterData(0, 5, [])).toEqual({
      skip: 0,
      take: 5,
      general: {},
      include: {},
    });
  });

  it('logs, notifies, and rethrows errors from invalid filter input', () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    expect(() => filterData(0, 10, null as unknown as FilterExtended[])).toThrow(
      TypeError
    );
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error building filter:',
      expect.any(TypeError)
    );
    expect(Bugsnag.notify).toHaveBeenCalledWith(expect.any(TypeError));

    consoleErrorSpy.mockRestore();
  });
});
