import { EntityRecord, RecordStatus } from './common';

export type NolemontUserRole =
  | 'Administrator'
  | 'Menadžer'
  | 'Magacioner'
  | 'Pregled';

export interface NolemontUser extends EntityRecord {
  firstName: string;
  lastName: string;
  email: string;
  role: NolemontUserRole;
  status: RecordStatus;
}
