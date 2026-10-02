import { EntityRecord } from './common';

export interface InventoryBrand extends EntityRecord {
  code: string;
  name: string;
  description: string;
}
