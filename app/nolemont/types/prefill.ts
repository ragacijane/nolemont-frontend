import { EntityRecord, RecordStatus } from './common';

export interface ArticlePrefill extends EntityRecord {
  brandId: string;
  brand: string;
  name: string;
  modelNumber: string;
  catalogNumber: string;
  categoryId: string;
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
  serialNumberHint: string;
  imagePath: string;
  status: RecordStatus;
}
