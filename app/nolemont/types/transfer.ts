import { EntityRecord } from './common';
import { InventoryItem } from './inventory';

export interface TransferLocation extends EntityRecord {
  name: string;
  address: string;
}

export interface ArticleTransfer extends EntityRecord {
  article: Pick<
    InventoryItem,
    'id' | 'code' | 'name' | 'brand' | 'modelNumber' | 'unit'
  >;
  fromLocation: TransferLocation;
  toLocation: TransferLocation;
  quantity: number;
  /** Exactly which pieces were moved; empty when only the quantity is tracked. */
  serialNumbers: string[];
  date: string;
  note: string;
  createdBy: string;
  createdAt: string;
  deliveryNote?: { id: string; number: string };
}

export interface CreateArticleTransfer {
  articleId: string;
  fromLocationId: string;
  toLocationId: string;
  /** For tools with serial numbers. */
  serialNumberIds?: string[];
  /** For tools without serial numbers. */
  quantity?: number;
  date: string;
  note: string;
}

export interface TransferQuery {
  search?: string;
  locationId?: string;
  dateFrom?: string;
  dateTo?: string;
  articleId?: string;
  hasDeliveryNote?: boolean;
}
