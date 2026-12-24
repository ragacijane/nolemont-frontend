import {
  InventoryStatus,
  SerialNumberStatus,
} from '@/app/nolemont/types/inventory';

export const INVENTORY_STATUSES: InventoryStatus[] = [
  'AVAILABLE',
  'IN_USE',
  'MAINTENANCE',
  'RESERVED',
];

/** Statuses that the user can set on a piece. */
export const SERIAL_NUMBER_STATUSES: SerialNumberStatus[] = [
  'AVAILABLE',
  'MAINTENANCE',
  'RESERVED',
];

export const INVENTORY_PAGE_SIZE_OPTIONS = [5, 10, 25];

export const STATUS_CHIP_COLOR: Record<
  InventoryStatus,
  'success' | 'warning' | 'info' | 'default'
> = {
  AVAILABLE: 'success',
  IN_USE: 'info',
  MAINTENANCE: 'warning',
  RESERVED: 'default',
};

/** Translation keys of the statuses. */
export const STATUS_LABEL_KEYS: Record<InventoryStatus, string> = {
  AVAILABLE: 'status.available',
  IN_USE: 'status.in_use',
  MAINTENANCE: 'status.maintenance',
  RESERVED: 'status.reserved',
};

/** Central warehouse id from the backend seed (prisma/seed/seed_locations.ts). */
export const CENTRAL_WAREHOUSE_LOCATION_ID =
  'c89e9e66-a2a6-5c62-beb0-0293dc55ddd8';
