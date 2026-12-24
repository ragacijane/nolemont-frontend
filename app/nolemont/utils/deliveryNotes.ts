import type { TFunction } from 'i18next';
import {
  ArticleTransfer,
  DeliveryNote,
  TransferLocation,
} from '@/app/nolemont/types';

/** Slashes are not allowed in file names, for example 142/2026. */
export const getDeliveryNoteFileName = (
  note: DeliveryNote,
  t: TFunction,
  extension: 'pdf' | 'xlsx'
) =>
  `${t('delivery_notes.note')} ${note.number.replace(/[\\/:*?"<>|]/g, '-')}.${extension}`;

export interface TransferRoute {
  key: string;
  fromLocation: TransferLocation;
  toLocation: TransferLocation;
  transfers: ArticleTransfer[];
}

/** One delivery note has one source and one destination. */
export const groupTransfersByRoute = (
  transfers: ArticleTransfer[]
): TransferRoute[] => {
  const routes = new Map<string, TransferRoute>();
  transfers.forEach(transfer => {
    const { fromLocation, toLocation } = transfer;
    const key = `${fromLocation.id}:${toLocation.id}`;
    const route = routes.get(key);
    if (route) route.transfers.push(transfer);
    else
      routes.set(key, { key, fromLocation, toLocation, transfers: [transfer] });
  });
  return Array.from(routes.values());
};

export interface DeliveryNoteRow {
  article: ArticleTransfer['article'];
  quantity: number;
  serialNumbers: string[];
  note: string;
}

/** Delivery note rows: the same tool from several transfers is one row. */
export const getDeliveryNoteRows = (
  transfers: ArticleTransfer[]
): DeliveryNoteRow[] => {
  const rows = new Map<string, DeliveryNoteRow>();
  transfers.forEach(({ article, quantity, serialNumbers, note }) => {
    const row = rows.get(article.id);
    if (!row) {
      rows.set(article.id, {
        article,
        quantity,
        serialNumbers: [...serialNumbers],
        note,
      });
      return;
    }
    row.quantity += quantity;
    row.serialNumbers.push(...serialNumbers);
    row.note = Array.from(new Set([row.note, note]))
      .filter(Boolean)
      .join('; ');
  });
  return Array.from(rows.values());
};

export const getTotalQuantity = (transfers: ArticleTransfer[]) =>
  transfers.reduce((total, transfer) => total + transfer.quantity, 0);
