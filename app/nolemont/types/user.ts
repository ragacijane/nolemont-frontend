import { EntityRecord, RecordStatus } from './common';

export interface NolemontUser extends EntityRecord {
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  roleName: string;
  status: RecordStatus;
  /** The backend never returns it; empty on update means "no change". */
  password: string;
}

export interface NolemontRole extends EntityRecord {
  name: string;
}
