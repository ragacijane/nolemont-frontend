import { axiosInstance } from '@/app/backend.instance';
import type { components } from '@/core/api-types/nolemont.generated';
import {
  ArticleTransfer,
  DeliveryNote,
  InventoryItem,
  InventoryItemInput,
  InventoryPieces,
} from '@/app/nolemont/types';
import { NolemontApi } from './contracts';
import { removeRequest, request, toQueryParams } from './httpRequest';

type Schemas = components['schemas'];
type ArticleDto = Schemas['ArticleResponseDto'];

export const toInventoryItem = (article: ArticleDto): InventoryItem => ({
  id: article.id,
  code: article.code,
  name: article.name,
  brandId: article.brandId ?? '',
  brand: article.brandName ?? '',
  modelNumber: article.modelNumber ?? '',
  catalogNumber: article.catalogNumber ?? '',
  description: article.description ?? '',
  categoryId: article.categoryId,
  powerSourceId: article.powerSourceId ?? '',
  toolGroupId: article.toolGroupId ?? '',
  toolTypeId: article.toolTypeId ?? '',
  impactTypeId: article.impactTypeId ?? '',
  // An uploaded image has priority over the catalog one.
  imagePath: article.imageFileId
    ? `${axiosInstance.defaults.baseURL}/files/${article.imageFileId}`
    : article.imagePath,
  purchaseDate: article.purchaseDate ?? '',
  vendor: article.vendor,
  invoiceNumber: article.invoiceNumber,
  unit: article.unit,
  serialTracked: article.serialTracked,
  allocations: article.stock,
  serialNumbers: article.serialNumbers,
});

/** The image is not sent: only `updateImage` changes it. */
const toArticlePayload = (
  input: InventoryItemInput
): Schemas['UpdateArticleDto'] => ({
  name: input.name,
  unit: input.unit,
  brandId: input.brandId,
  modelNumber: input.modelNumber,
  catalogNumber: input.catalogNumber,
  description: input.description,
  categoryId: input.categoryId,
  toolGroupId: input.toolGroupId,
  toolTypeId: input.toolTypeId,
  impactTypeId: input.impactTypeId,
  powerSourceId: input.powerSourceId,
  purchaseDate: input.purchaseDate || null,
  vendor: input.vendor,
  invoiceNumber: input.invoiceNumber,
});

const toPiecesPayload = (
  serialTracked: boolean,
  { serialNumbers, quantity }: InventoryPieces
): Schemas['AddArticleStockDto'] =>
  serialTracked ? { serialNumbers } : { quantity };

export const httpInventory: NolemontApi['inventory'] = {
  async list({ rowsPerPage, ...query }) {
    const page = await request<Schemas['ArticlePageResponseDto']>({
      url: '/articles',
      params: toQueryParams({ ...query, pageSize: rowsPerPage }),
    });
    return { ...page, items: page.items.map(toInventoryItem) };
  },
  async listAll() {
    const page = await request<Schemas['ArticlePageResponseDto']>({
      url: '/articles',
      params: { sortBy: 'nameAsc' },
    });
    return page.items.map(toInventoryItem);
  },
  async get(id) {
    return toInventoryItem(await request({ url: `/articles/${id}` }));
  },
  async create({ serialNumbers, quantity, ...input }) {
    return toInventoryItem(
      await request({
        method: 'post',
        url: '/articles',
        data: {
          ...toArticlePayload(input),
          ...toPiecesPayload(input.serialTracked, {
            serialNumbers,
            quantity,
          }),
          code: input.code,
          serialTracked: input.serialTracked,
          imagePath: input.imagePath,
        },
      })
    );
  },
  async update(id, input) {
    return toInventoryItem(
      await request({
        method: 'patch',
        url: `/articles/${id}`,
        data: toArticlePayload(input),
      })
    );
  },
  async addPieces(item, pieces) {
    return toInventoryItem(
      await request({
        method: 'post',
        url: `/articles/${item.id}/stock`,
        data: toPiecesPayload(item.serialTracked, pieces),
      })
    );
  },
  async updateSerialNumber(id, serialNumberId, input) {
    return toInventoryItem(
      await request({
        method: 'patch',
        url: `/articles/${id}/serial-numbers/${serialNumberId}`,
        data: input,
      })
    );
  },
  removeSerialNumber: (id, serialNumberId) =>
    removeRequest(`/articles/${id}/serial-numbers/${serialNumberId}`),
  remove: id => removeRequest(`/articles/${id}`),
  async updateImage(id, file) {
    const data = new FormData();
    data.append('file', file);
    return toInventoryItem(
      await request({ method: 'put', url: `/articles/${id}/image`, data })
    );
  },
};

const toTransfer = ({
  article: { brandName, modelNumber, ...article },
  transferDate,
  ...transfer
}: Schemas['TransferResponseDto']): ArticleTransfer => ({
  ...transfer,
  article: {
    ...article,
    brand: brandName ?? '',
    modelNumber: modelNumber ?? '',
  },
  date: transferDate,
});

export const httpTransfers: NolemontApi['transfers'] = {
  async list(query = {}) {
    const rows = await request<Schemas['TransferResponseDto'][]>({
      url: '/transfers',
      params: toQueryParams(query),
    });
    return rows.map(toTransfer);
  },
  async create({ date, ...input }) {
    return toTransfer(
      await request({
        method: 'post',
        url: '/transfers',
        data: { ...input, transferDate: date },
      })
    );
  },
  discard: id => removeRequest(`/transfers/${id}`),
};

const toDeliveryNote = ({
  transfers,
  ...note
}: Schemas['DeliveryNoteResponseDto']): DeliveryNote => ({
  ...note,
  transfers: transfers.map(toTransfer),
});

export const httpDeliveryNotes: NolemontApi['deliveryNotes'] = {
  async list(query = {}) {
    const rows = await request<Schemas['DeliveryNoteResponseDto'][]>({
      url: '/delivery-notes',
      params: toQueryParams(query),
    });
    return rows.map(toDeliveryNote);
  },
  async get(id) {
    return toDeliveryNote(await request({ url: `/delivery-notes/${id}` }));
  },
  async create(input) {
    return toDeliveryNote(
      await request({ method: 'post', url: '/delivery-notes', data: input })
    );
  },
  async update(id, input) {
    return toDeliveryNote(
      await request({
        method: 'patch',
        url: `/delivery-notes/${id}`,
        data: input,
      })
    );
  },
};
