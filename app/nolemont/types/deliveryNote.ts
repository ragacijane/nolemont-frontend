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

export interface DeliveryNoteQuery {
  search?: string;
  locationId?: string;
}
