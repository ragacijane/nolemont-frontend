export type RecordStatus = 'Aktivan' | 'Neaktivan';

export interface EntityRecord {
  id: string;
}

export type CreateInput<T extends EntityRecord> = Omit<T, 'id'>;
