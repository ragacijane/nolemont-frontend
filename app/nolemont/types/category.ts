import { EntityRecord } from './common';

export interface InventoryCategory extends EntityRecord {
  code: string;
  name: string;
  description: string;
}
