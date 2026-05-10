import Bugsnag from '../../bugsnag';
import { NotifiableError } from '@bugsnag/js';
import { FilterExtended } from '../models/filterModel';

export const filterData = (
  skip: number,
  take: number,
  filters: FilterExtended[],
  include?: string | { [key: string]: boolean }
) => {
  try {
    const nonEmptyFilters = filters.filter(
      ({ columnValue }) => columnValue !== ''
    );

    const generalFilters = nonEmptyFilters.map(
      ({ columnName, columnValue, operator }) => {
        return {
          [columnName]: {
            value: columnValue,
            operator: operator,
          },
        };
      }
    );

    const filter = {
      skip,
      take,
      general: Object.assign({}, ...generalFilters),
      include: include || {},
    };

    return filter;
  } catch (error) {
    console.error('Error building filter:', error);
    Bugsnag.notify(error as NotifiableError);
    throw error;
  }
};
