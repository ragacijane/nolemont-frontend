import { CENTRAL_WAREHOUSE_LOCATION_ID } from '@/app/nolemont/constants';
import { makeItem, makePiece } from '@/app/nolemont/testing/factories';
import { InventoryLocation } from '@/app/nolemont/types';
import { getDashboardSummary } from '@/app/nolemont/utils/dashboardSummary';

const location = (id: string, name: string) =>
  ({ id, name }) as InventoryLocation;

describe('getDashboardSummary', () => {
  const locations = [
    location('a', 'Bambi'),
    location(CENTRAL_WAREHOUSE_LOCATION_ID, 'Centralni magacin'),
    location('b', 'Rafinerija'),
  ];

  it('splits quantities between the warehouse and the sites', () => {
    const summary = getDashboardSummary(
      [
        makeItem({
          id: '1',
          serialTracked: false,
          allocations: [
            { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 5 },
            { locationId: 'b', quantity: 3 },
          ],
        }),
        makeItem({
          id: '2',
          allocations: [
            { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 2 },
          ],
          serialNumbers: [
            makePiece('1'),
            makePiece('2', { status: 'MAINTENANCE' }),
          ],
        }),
      ],
      locations
    );

    expect(summary).toMatchObject({
      totalQuantity: 10,
      siteCount: 2,
      sitesWithToolsCount: 1,
      assignedQuantity: 3,
      warehouseQuantity: 7,
      maintenanceQuantity: 1,
    });
    expect(summary.maintenanceItems.map(({ item }) => item.id)).toEqual(['2']);
    // The warehouse is not a site, and sites are sorted by quantity.
    expect(summary.sites.map(site => site.id)).toEqual(['b', 'a']);
  });

  it('leaves out closed sites', () => {
    const closed = { ...location('c', 'Boysen'), closedAt: '2026-12-23' };
    expect(getDashboardSummary([], [...locations, closed]).siteCount).toBe(2);
  });

  it('handles an empty inventory', () => {
    expect(getDashboardSummary([], locations)).toMatchObject({
      totalQuantity: 0,
      siteCount: 2,
      assignedQuantity: 0,
      maintenanceItems: [],
    });
  });
});
