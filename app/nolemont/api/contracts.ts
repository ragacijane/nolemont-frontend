import {
  ArticlePrefill,
  ArticleTransfer,
  CreateArticleTransfer,
  CreateDeliveryNote,
  CreateInput,
  CreateInventoryItem,
  DeliveryNote,
  DeliveryNoteQuery,
  EntityRecord,
  InventoryBrand,
  InventoryCategory,
  InventoryFilters,
  InventoryItem,
  InventoryItemInput,
  InventoryLocation,
  InventoryPage,
  InventoryPieces,
  NolemontRole,
  NolemontUser,
  SerialNumberInput,
  ToolCatalogConfig,
  ToolFilterOption,
  ToolGroupConfig,
  ToolTypeConfig,
  TransferQuery,
  UpdateDeliveryNote,
} from '@/app/nolemont/types';

export interface CrudResource<T extends EntityRecord> {
  list(): Promise<T[]>;
  create(input: CreateInput<T>): Promise<T>;
  update(id: string, input: CreateInput<T>): Promise<T>;
  remove(id: string): Promise<void>;
}

export interface NolemontApi {
  /** "Alati" on the screen, "articles" on the backend. */
  inventory: {
    list(filters: InventoryFilters): Promise<InventoryPage>;
    listAll(): Promise<InventoryItem[]>;
    get(id: string): Promise<InventoryItem>;
    /** All pieces of a new tool enter the central warehouse. */
    create(input: CreateInventoryItem): Promise<InventoryItem>;
    update(id: string, input: InventoryItemInput): Promise<InventoryItem>;
    /** Adds pieces to an existing tool, always to the central warehouse. */
    addPieces(
      item: Pick<InventoryItem, 'id' | 'serialTracked'>,
      pieces: InventoryPieces
    ): Promise<InventoryItem>;
    updateSerialNumber(
      id: string,
      serialNumberId: string,
      input: SerialNumberInput
    ): Promise<InventoryItem>;
    removeSerialNumber(id: string, serialNumberId: string): Promise<void>;
    remove(id: string): Promise<void>;
    updateImage(id: string, file: File): Promise<InventoryItem>;
  };
  transfers: {
    list(query?: TransferQuery): Promise<ArticleTransfer[]>;
    create(input: CreateArticleTransfer): Promise<ArticleTransfer>;
    /** Returns the tools to the source; only without a delivery note. */
    discard(id: string): Promise<void>;
  };
  deliveryNotes: {
    list(query?: DeliveryNoteQuery): Promise<DeliveryNote[]>;
    get(id: string): Promise<DeliveryNote>;
    create(input: CreateDeliveryNote): Promise<DeliveryNote>;
    update(id: string, input: UpdateDeliveryNote): Promise<DeliveryNote>;
  };
  users: CrudResource<NolemontUser>;
  roles: { list(): Promise<NolemontRole[]> };
  locations: CrudResource<InventoryLocation> & {
    /** Possible only when no tools and no transfers without a delivery note are left. */
    close(id: string): Promise<InventoryLocation>;
    reopen(id: string): Promise<InventoryLocation>;
  };
  categories: CrudResource<InventoryCategory>;
  brands: CrudResource<InventoryBrand>;
  toolGroups: CrudResource<ToolGroupConfig>;
  toolTypes: CrudResource<ToolTypeConfig>;
  impactTypes: CrudResource<ToolFilterOption>;
  powerSources: CrudResource<ToolFilterOption>;
  prefills: CrudResource<ArticlePrefill>;
  /** All technical classifications in one call, for forms and filters. */
  toolCatalogConfig: { get(): Promise<ToolCatalogConfig> };
}
