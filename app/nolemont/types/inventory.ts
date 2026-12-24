import { EntityRecord } from './common';

/** Stored status of one piece. */
export type SerialNumberStatus = 'AVAILABLE' | 'MAINTENANCE' | 'RESERVED';

/** `IN_USE` is not stored: a working piece outside the central warehouse is in use. */
export type InventoryStatus = SerialNumberStatus | 'IN_USE';

export type InventorySortOption =
  | 'purchaseDateDesc'
  | 'purchaseDateAsc'
  | 'nameAsc'
  | 'nameDesc';

/** One physical piece of a tool. */
export interface ToolSerialNumber extends EntityRecord {
  serialNumber: string;
  note: string;
  status: SerialNumberStatus;
  locationId: string;
}

export interface InventoryAllocation {
  locationId: string;
  quantity: number;
}

/**
 * A tool model (e.g. Makita DDF482), "article" on the backend. Two identical
 * tools with different serial numbers are one record with two pieces.
 */
export interface InventoryItem extends EntityRecord {
  /** Internal code printed on the delivery note, e.g. NM-015. */
  code: string;
  name: string;
  brandId: string;
  brand: string;
  modelNumber: string;
  catalogNumber: string;
  description: string;
  categoryId: string;
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
  imagePath: string;
  purchaseDate: string;
  vendor: string;
  invoiceNumber: string;
  unit: string;
  /** false: consumables and sets, only the quantity is tracked. */
  serialTracked: boolean;
  allocations: InventoryAllocation[];
  serialNumbers: ToolSerialNumber[];
}

/** New pieces: serial numbers or a quantity, depending on `serialTracked`. */
export interface InventoryPieces {
  serialNumbers: string[];
  quantity: number;
}

export type InventoryItemInput = Omit<
  InventoryItem,
  'id' | 'brand' | 'allocations' | 'serialNumbers'
>;

export type CreateInventoryItem = InventoryItemInput & InventoryPieces;

export type SerialNumberInput = Pick<
  ToolSerialNumber,
  'serialNumber' | 'note' | 'status'
>;

export interface InventoryFilters {
  search: string;
  categoryId: string;
  brandId: string;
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

export interface InventoryPage {
  items: InventoryItem[];
  total: number;
  totalAll: number;
}

export const getInventoryQuantity = (item: InventoryItem) =>
  item.allocations.reduce(
    (total, allocation) => total + allocation.quantity,
    0
  );

/** Brand + model when present, otherwise the tool name (e.g. "Makita DDF482"). */
export const getInventoryDisplayName = (
  item: Pick<InventoryItem, 'brand' | 'modelNumber' | 'name'>
) =>
  item.modelNumber
    ? [item.brand, item.modelNumber].filter(Boolean).join(' ')
    : item.name;
