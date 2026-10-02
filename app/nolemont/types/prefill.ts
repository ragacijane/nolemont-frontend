import { EntityRecord, RecordStatus } from './common';

/** Naziv brenda iz šifarnika artikala (Šifarnici artikala → Brendovi). */
export type ToolBrand = string;

export interface ArticlePrefill extends EntityRecord {
  brand: ToolBrand;
  name: string;
  modelNumber: string;
  catalogNumber: string;
  categoryId: string;
  defaultLocationId: string;
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
  serialNumberHint: string;
  imagePath: string;
  status: RecordStatus;
}
