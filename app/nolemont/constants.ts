import {
  InventorySortOption,
  InventoryStatus,
} from '@/app/nolemont/types/inventory';

export const INVENTORY_STATUSES: Array<InventoryStatus | 'All'> = [
  'All',
  'Available',
  'In Use',
  'Maintenance',
  'Reserved',
];

export const SORT_OPTIONS: InventorySortOption[] = [
  'purchaseDateDesc',
  'purchaseDateAsc',
  'nameAsc',
  'nameDesc',
];

export const INVENTORY_PAGE_SIZE_OPTIONS = [5, 10, 25];

export const STATUS_CHIP_COLOR: Record<
  InventoryStatus,
  'success' | 'warning' | 'info' | 'default'
> = {
  Available: 'success',
  'In Use': 'info',
  Maintenance: 'warning',
  Reserved: 'default',
};

export const STATUS_LABELS: Record<InventoryStatus, string> = {
  Available: 'Dostupno',
  'In Use': 'U upotrebi',
  Maintenance: 'Na servisu',
  Reserved: 'Rezervisano',
};

export const SORT_LABELS: Record<InventorySortOption, string> = {
  purchaseDateDesc: 'Datum kupovine - najnovije',
  purchaseDateAsc: 'Datum kupovine - najstarije',
  nameAsc: 'Naziv - A-Z',
  nameDesc: 'Naziv - Z-A',
};

/** Id centralnog magacina iz backend seed-a (prisma/seed/seed_locations.ts). */
export const CENTRAL_WAREHOUSE_LOCATION_ID =
  'c89e9e66-a2a6-5c62-beb0-0293dc55ddd8';
