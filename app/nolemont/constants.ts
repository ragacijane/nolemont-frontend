import {
  InventoryHeader,
  InventorySortOption,
  InventoryStatus,
  ToolType,
  Warehouse,
} from '@/app/nolemont/types/inventory';

export const INVENTORY_HEADERS: InventoryHeader[] = [
  { key: 'name', label: 'Naziv alata', minWidth: 220 },
  { key: 'category', label: 'Kategorija', minWidth: 150 },
  { key: 'quantity', label: 'Količina', minWidth: 100, align: 'right' },
  { key: 'location', label: 'Lokacija', minWidth: 150 },
  { key: 'purchaseDate', label: 'Datum kupovine', minWidth: 140 },
  { key: 'vendor', label: 'Prodavac', minWidth: 180 },
  { key: 'invoiceNumber', label: 'Broj računa', minWidth: 140 },
  { key: 'serialNumber', label: 'Serijski broj', minWidth: 150 },
  { key: 'status', label: 'Status', minWidth: 130 },
];

export const TOOL_TYPES: Array<ToolType | 'All'> = [
  'All',
  'Power Tools',
  'Hand Tools',
  'Measuring Equipment',
  'Safety Equipment',
  'Heavy Machinery',
];

export const INVENTORY_STATUSES: Array<InventoryStatus | 'All'> = [
  'All',
  'Available',
  'In Use',
  'Maintenance',
  'Reserved',
];

export const WAREHOUSE_OPTIONS: Array<Warehouse | 'All'> = [
  'All',
  'Glavni magacin',
  'Magacin alata',
  'Magacin mernih uredjaja',
  'Soba zastitne opreme',
  'Spoljni plato',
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

export const CATEGORY_CHIP_COLOR: Record<
  ToolType,
  'primary' | 'secondary' | 'success' | 'warning' | 'info'
> = {
  'Power Tools': 'primary',
  'Hand Tools': 'secondary',
  'Measuring Equipment': 'info',
  'Safety Equipment': 'success',
  'Heavy Machinery': 'warning',
};

export const CATEGORY_LABELS: Record<ToolType, string> = {
  'Power Tools': 'Elektricni alati',
  'Hand Tools': 'Rucni alati',
  'Measuring Equipment': 'Merna oprema',
  'Safety Equipment': 'Zastitna oprema',
  'Heavy Machinery': 'Teske masine',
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
