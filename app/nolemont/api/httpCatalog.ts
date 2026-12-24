import type { components } from '@/core/api-types/nolemont.generated';
import {
  ArticlePrefill,
  CreateInput,
  ToolCatalogConfig,
  ToolFilterOption,
  ToolTypeConfig,
} from '@/app/nolemont/types';
import { CrudResource } from './contracts';
import { removeRequest, request } from './httpRequest';

type Schemas = components['schemas'];
type CatalogItem = Schemas['CatalogItemResponseDto'];

const catalogResource = <T extends ToolFilterOption>(
  kind: string,
  toItem: (item: CatalogItem) => T
): CrudResource<T> => {
  const url = `/catalog/${kind}`;
  return {
    async list() {
      return (await request<CatalogItem[]>({ url })).map(toItem);
    },
    async create(input) {
      return toItem(await request({ method: 'post', url, data: input }));
    },
    async update(id, input) {
      // The code is stable and the backend rejects it on update.
      const { code: _code, ...data } = input as CreateInput<ToolFilterOption>;
      return toItem(
        await request({ method: 'patch', url: `${url}/${id}`, data })
      );
    },
    remove: id => removeRequest(`${url}/${id}`),
  };
};

const toOption = ({
  id,
  code,
  name,
  description,
}: CatalogItem): ToolFilterOption => ({ id, code, name, description });

const toToolType = (item: CatalogItem): ToolTypeConfig => ({
  ...toOption(item),
  groupId: item.groupId ?? '',
});

export const httpCatalog = {
  categories: catalogResource('categories', toOption),
  brands: catalogResource('brands', toOption),
  toolGroups: catalogResource('tool-groups', toOption),
  toolTypes: catalogResource('tool-types', toToolType),
  impactTypes: catalogResource('impact-types', toOption),
  powerSources: catalogResource('power-sources', toOption),
};

export const getToolCatalogConfig = async (): Promise<ToolCatalogConfig> => {
  const [groups, types, impactTypes, powerSources] = await Promise.all([
    httpCatalog.toolGroups.list(),
    httpCatalog.toolTypes.list(),
    httpCatalog.impactTypes.list(),
    httpCatalog.powerSources.list(),
  ]);
  return { groups, types, impactTypes, powerSources };
};

const toPrefill = ({
  brandName,
  ...prefill
}: Schemas['ArticlePrefillResponseDto']): ArticlePrefill => ({
  ...prefill,
  brand: brandName,
});

const toPrefillPayload = ({
  brand: _brand,
  ...input
}: CreateInput<ArticlePrefill>): Schemas['CreateArticlePrefillDto'] => input;

export const httpPrefills: CrudResource<ArticlePrefill> = {
  async list() {
    const rows = await request<Schemas['ArticlePrefillResponseDto'][]>({
      url: '/article-prefills',
    });
    return rows.map(toPrefill);
  },
  async create(input) {
    return toPrefill(
      await request({
        method: 'post',
        url: '/article-prefills',
        data: toPrefillPayload(input),
      })
    );
  },
  async update(id, input) {
    return toPrefill(
      await request({
        method: 'patch',
        url: `/article-prefills/${id}`,
        data: toPrefillPayload(input),
      })
    );
  },
  remove: id => removeRequest(`/article-prefills/${id}`),
};
