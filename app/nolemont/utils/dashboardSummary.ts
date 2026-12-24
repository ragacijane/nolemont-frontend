import { CENTRAL_WAREHOUSE_LOCATION_ID } from '@/app/nolemont/constants';
import {
  getInventoryQuantity,
  InventoryItem,
  InventoryLocation,
} from '@/app/nolemont/types';

export interface DashboardSummary {
  totalQuantity: number;
  siteCount: number;
  sitesWithToolsCount: number;
  /** Pieces assigned outside the central warehouse. */
  assignedQuantity: number;
  warehouseQuantity: number;
  maintenanceQuantity: number;
  /** Tools with at least one piece in maintenance. */
  maintenanceItems: { item: InventoryItem; quantity: number }[];
  /** Active sites (without the warehouse), sorted from most to fewest tools. */
  sites: { id: string; name: string; quantity: number }[];
}

export const getDashboardSummary = (
  articles: InventoryItem[],
  locations: InventoryLocation[]
): DashboardSummary => {
  const quantities = new Map<string, number>();
  articles.forEach(article =>
    article.allocations.forEach(({ locationId, quantity }) =>
      quantities.set(locationId, (quantities.get(locationId) ?? 0) + quantity)
    )
  );

  const sites = locations
    .filter(
      ({ id, closedAt }) => id !== CENTRAL_WAREHOUSE_LOCATION_ID && !closedAt
    )
    .map(({ id, name }) => ({ id, name, quantity: quantities.get(id) ?? 0 }))
    .sort(
      (first, second) =>
        second.quantity - first.quantity ||
        first.name.localeCompare(second.name, 'sr')
    );
  const totalQuantity = articles.reduce(
    (total, item) => total + getInventoryQuantity(item),
    0
  );
  const warehouseQuantity = quantities.get(CENTRAL_WAREHOUSE_LOCATION_ID) ?? 0;
  const maintenanceItems = articles
    .map(item => ({
      item,
      quantity: item.serialNumbers.filter(
        piece => piece.status === 'MAINTENANCE'
      ).length,
    }))
    .filter(({ quantity }) => quantity > 0);

  return {
    totalQuantity,
    siteCount: sites.length,
    sitesWithToolsCount: sites.filter(site => site.quantity > 0).length,
    assignedQuantity: totalQuantity - warehouseQuantity,
    warehouseQuantity,
    maintenanceQuantity: maintenanceItems.reduce(
      (total, { quantity }) => total + quantity,
      0
    ),
    maintenanceItems,
    sites,
  };
};
