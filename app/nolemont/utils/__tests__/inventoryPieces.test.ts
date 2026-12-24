import { CENTRAL_WAREHOUSE_LOCATION_ID } from '@/app/nolemont/constants';
import { makeItem, makePiece } from '@/app/nolemont/testing/factories';
import {
  findDuplicateSerialNumber,
  findExistingModel,
  getStatusCounts,
  splitSerialNumbers,
} from '@/app/nolemont/utils/inventoryPieces';

describe('getStatusCounts', () => {
  it('counts pieces by status and treats pieces on sites as in use', () => {
    const item = makeItem({
      serialNumbers: [
        makePiece('1'),
        makePiece('2', { locationId: 'site' }),
        makePiece('3', { locationId: 'site', status: 'MAINTENANCE' }),
        makePiece('4', { locationId: 'site' }),
      ],
    });
    expect(getStatusCounts(item)).toEqual([
      { status: 'AVAILABLE', quantity: 1 },
      { status: 'IN_USE', quantity: 2 },
      { status: 'MAINTENANCE', quantity: 1 },
    ]);
  });

  it('uses quantities when the tool has no serial numbers', () => {
    const item = makeItem({
      serialTracked: false,
      allocations: [
        { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 7 },
        { locationId: 'site', quantity: 3 },
      ],
    });
    expect(getStatusCounts(item)).toEqual([
      { status: 'AVAILABLE', quantity: 7 },
      { status: 'IN_USE', quantity: 3 },
    ]);
  });
});

describe('serial number input', () => {
  it('reads one serial number per line and ignores empty lines', () => {
    expect(splitSerialNumbers(' SN1 \r\n\nSN2, SN3;')).toEqual([
      'SN1',
      'SN2',
      'SN3',
    ]);
  });

  it('finds duplicates in the input and among existing pieces', () => {
    expect(findDuplicateSerialNumber(['a', 'b', 'A'])).toBe('A');
    expect(findDuplicateSerialNumber(['sn1'], [makePiece('SN1')])).toBe('sn1');
    expect(findDuplicateSerialNumber(['a', 'b'])).toBeUndefined();
  });
});

describe('findExistingModel', () => {
  const items = [makeItem()];

  it('matches the same brand and model regardless of case', () => {
    expect(findExistingModel(items, 'brand-makita', ' ddf482 ')).toBe(items[0]);
  });

  it('does not match another brand or an empty model', () => {
    expect(findExistingModel(items, 'brand-hilti', 'DDF482')).toBeUndefined();
    expect(findExistingModel(items, 'brand-makita', '')).toBeUndefined();
  });
});
