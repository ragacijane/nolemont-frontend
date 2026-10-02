export type InventoryStatus =
  | 'Available'
  | 'In Use'
  | 'Maintenance'
  | 'Reserved';

export type InventorySortOption =
  | 'purchaseDateDesc'
  | 'purchaseDateAsc'
  | 'nameAsc'
  | 'nameDesc';

export interface InventoryItem {
  id: string;
  name: string;
  brand?: string;
  modelNumber?: string;
  catalogNumber?: string;
  description?: string;
  categoryId: string;
  allocations: InventoryAllocation[];
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
  imagePath?: string;
  purchaseDate: string;
  vendor: string;
  invoiceNumber: string;
  serialNumber: string;
  status: InventoryStatus;
}

export interface InventoryAllocation {
  locationId: string;
  quantity: number;
}

export interface InventoryFilters {
  search: string;
  categoryId: string;
  brand: string;
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
  status: InventoryStatus | 'All';
  locationId: string;
  sortBy: InventorySortOption;
  page: number;
  rowsPerPage: number;
}

export const getInventoryQuantity = (item: InventoryItem) =>
  item.allocations.reduce(
    (total, allocation) => total + allocation.quantity,
    0
  );

/** Brend + model kada postoje, inače naziv artikla (npr. "Makita DDF482"). */
export const getInventoryDisplayName = (item: InventoryItem) =>
  [item.brand, item.modelNumber].filter(Boolean).join(' ') || item.name;

export const getInventoryLocationIds = (item: InventoryItem) =>
  item.allocations
    .filter(item => item.quantity > 0)
    .map(item => item.locationId);

export interface InventoryQuery extends InventoryFilters {}

export interface InventoryPage {
  items: InventoryItem[];
  total: number;
  totalAll: number;
}
