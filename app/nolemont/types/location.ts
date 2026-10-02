import { EntityRecord } from './common';

export interface InventoryLocation extends EntityRecord {
  code: string;
  name: string;
  primaryContact: string;
  openedAt: string;
  address: string;
}
