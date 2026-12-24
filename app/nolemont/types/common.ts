export type RecordStatus = 'ACTIVE' | 'INACTIVE';

export interface EntityRecord {
  id: string;
}

export type CreateInput<T extends EntityRecord> = Omit<T, 'id'>;
