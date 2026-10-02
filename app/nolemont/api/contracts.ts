import {
  CreateInput,
  EntityRecord,
  InventoryBrand,
  InventoryCategory,
  InventoryLocation,
  InventoryPage,
  InventoryItem,
  InventoryQuery,
  NolemontUser,
  ArticlePrefill,
  ToolCatalogConfig,
  ArticleTransfer,
  CreateArticleTransfer,
  TransferQuery,
} from '@/app/nolemont/types';

export interface CrudResource<T extends EntityRecord> {
  list(): Promise<T[]>;
  create(input: CreateInput<T>): Promise<T>;
  update(id: string, input: CreateInput<T>): Promise<T>;
  remove(id: string): Promise<void>;
}

export interface NolemontApi {
  inventory: {
    list(query: InventoryQuery): Promise<InventoryPage>;
    listAll(): Promise<InventoryItem[]>;
    get(id: string): Promise<InventoryItem | null>;
    create(input: InventoryItem): Promise<InventoryItem>;
    update(id: string, input: InventoryItem): Promise<InventoryItem>;
    /** Briše artikal; odbija brisanje kada bi ostala siroče istorija ili aktivna upotreba. */
    remove(id: string): Promise<void>;
    /** Zamenjava slike artikla (mini upload iz tabele), vraća ažuriran artikal. */
    updateImage(id: string, file: File): Promise<InventoryItem>;
  };
  transfers: {
    list(query?: TransferQuery): Promise<ArticleTransfer[]>;
    create(input: CreateArticleTransfer): Promise<ArticleTransfer>;
  };
  users: CrudResource<NolemontUser>;
  locations: CrudResource<InventoryLocation>;
  categories: CrudResource<InventoryCategory>;
  brands: CrudResource<InventoryBrand>;
  prefills: CrudResource<ArticlePrefill>;
  toolCatalogConfig: {
    get(): Promise<ToolCatalogConfig>;
    save(config: ToolCatalogConfig): Promise<ToolCatalogConfig>;
    reset(): Promise<ToolCatalogConfig>;
  };
}
