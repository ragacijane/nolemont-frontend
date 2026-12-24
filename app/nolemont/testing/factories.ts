import { CENTRAL_WAREHOUSE_LOCATION_ID } from '@/app/nolemont/constants';
import {
  ArticleTransfer,
  InventoryItem,
  ToolSerialNumber,
} from '@/app/nolemont/types';

/** Shared test data; the application does not use it. */
export const makePiece = (
  serialNumber: string,
  overrides: Partial<ToolSerialNumber> = {}
): ToolSerialNumber => ({
  id: `piece-${serialNumber}`,
  serialNumber,
  note: '',
  status: 'AVAILABLE',
  locationId: CENTRAL_WAREHOUSE_LOCATION_ID,
  ...overrides,
});

export const makeItem = (
  overrides: Partial<InventoryItem> = {}
): InventoryItem => ({
  id: 'item-1',
  code: 'AL-0001',
  name: 'Akumulatorska bušilica',
  brandId: 'brand-makita',
  brand: 'Makita',
  modelNumber: 'DDF482',
  catalogNumber: '',
  description: '',
  categoryId: '',
  powerSourceId: '',
  toolGroupId: '',
  toolTypeId: '',
  impactTypeId: '',
  imagePath: '',
  purchaseDate: '2026-01-01',
  vendor: '',
  invoiceNumber: '',
  unit: 'kom',
  serialTracked: true,
  allocations: [],
  serialNumbers: [],
  ...overrides,
});

export const makeTransfer = (
  id: string,
  overrides: Partial<ArticleTransfer> = {}
): ArticleTransfer => ({
  id,
  article: makeItem(),
  fromLocation: { id: 'warehouse', name: 'Centralni magacin', address: '' },
  toLocation: { id: 'site-a', name: 'Bambi', address: '' },
  quantity: 1,
  serialNumbers: [],
  date: '2026-12-15',
  note: '',
  createdBy: 'Admin',
  createdAt: '2026-12-15T10:00:00.000Z',
  ...overrides,
});
