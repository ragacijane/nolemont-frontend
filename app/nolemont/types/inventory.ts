export type InventoryStatus =
  | 'Available'
  | 'In Use'
  | 'Maintenance'
  | 'Reserved';

export type ToolType =
  | 'Power Tools'
  | 'Hand Tools'
  | 'Measuring Equipment'
  | 'Safety Equipment'
  | 'Heavy Machinery';

export type Warehouse =
  | 'Glavni magacin'
  | 'Magacin alata'
  | 'Magacin mernih uredjaja'
  | 'Soba zastitne opreme'
  | 'Spoljni plato';

export type InventorySortOption =
  | 'purchaseDateDesc'
  | 'purchaseDateAsc'
  | 'nameAsc'
  | 'nameDesc';

export interface InventoryRow {
  id: string;
  name: string;
  category: ToolType;
  warehouse: Warehouse;
  quantity: number;
  location: string;
  purchaseDate: string;
  vendor: string;
  invoiceNumber: string;
  serialNumber: string;
  status: InventoryStatus;
}

export interface InventoryHeader {
  key: keyof InventoryRow;
  label: string;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
}

export interface InventoryFilters {
  search: string;
  category: ToolType | 'All';
  status: InventoryStatus | 'All';
  warehouse: Warehouse | 'All';
  sortBy: InventorySortOption;
  page: number;
  rowsPerPage: number;
}
