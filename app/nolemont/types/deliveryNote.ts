import { EntityRecord } from './common';
import { ArticleTransfer, TransferLocation } from './transfer';

/** Delivery note: transfers with the same source and destination. */
export interface DeliveryNote extends EntityRecord {
  /** Sequence number within the year, e.g. 142/2026. */
  number: string;
  issuedAt: string;
  issuePlace: string;
  issuedBy: string;
  receivedBy: string;
  note: string;
  fromLocation: TransferLocation;
  toLocation: TransferLocation;
  createdBy: string;
  transfers: ArticleTransfer[];
}

export interface CreateDeliveryNote {
  transferIds: string[];
  issuedAt: string;
  issuePlace: string;
  issuedBy: string;
  receivedBy: string;
  note: string;
}

/** Missing values stay as they are; the number never changes. */
export interface UpdateDeliveryNote
  extends Partial<Omit<CreateDeliveryNote, 'transferIds'>> {
  addTransferIds?: string[];
  /** They stay as transfers without a delivery note. */
  removeTransferIds?: string[];
}

export interface DeliveryNoteQuery {
  search?: string;
  locationId?: string;
}
