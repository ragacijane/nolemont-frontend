import { EntityRecord } from './common';

export interface ArticleTransfer extends EntityRecord {
  articleId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  date: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

export interface CreateArticleTransfer {
  articleId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  date: string;
  note: string;
  createdBy: string;
}

export interface TransferQuery {
  search?: string;
  locationId?: string;
  dateFrom?: string;
  dateTo?: string;
  articleId?: string;
}
