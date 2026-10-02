import { NolemontApi, CrudResource } from './contracts';
import {
  mockBrands,
  mockCategories,
  mockInventoryItems,
  mockLocations,
  mockUsers,
} from '@/app/nolemont/data/mockData';
import {
  ArticlePrefill,
  CreateInput,
  EntityRecord,
  InventoryBrand,
  InventoryCategory,
  InventoryItem,
  InventoryLocation,
  InventoryQuery,
  NolemontUser,
  ToolCatalogConfig,
  ToolFilterOption,
  ArticleTransfer,
  CreateArticleTransfer,
  TransferQuery,
} from '@/app/nolemont/types';
import { toolCatalogPrefills } from '@/app/nolemont/data/toolCatalog';
import { defaultToolCatalogConfiguration } from '@/app/nolemont/data/toolCatalogConfiguration';
import {
  fileToStoredImage,
  validateImageFile,
} from '@/app/nolemont/utils/imageUpload';

const STORAGE_KEYS = {
  inventory: 'nolemont.inventory.v1',
  users: 'nolemont.users.v1',
  locations: 'nolemont.locations.v1',
  categories: 'nolemont.categories.v1',
  brands: 'nolemont.brands.v1',
  prefills: 'nolemont.prefills.v1',
  toolCatalogConfig: 'nolemont.tool-catalog-config.v1',
  transfers: 'nolemont.transfers.v1',
} as const;

const legacyNames = {
  groups: Object.fromEntries(
    defaultToolCatalogConfiguration.groups.map(item => [item.name, item.id])
  ),
  types: Object.fromEntries(
    defaultToolCatalogConfiguration.types.map(item => [item.name, item.id])
  ),
  impactTypes: Object.fromEntries(
    defaultToolCatalogConfiguration.impactTypes.map(item => [
      item.name,
      item.id,
    ])
  ),
  powerSources: Object.fromEntries(
    defaultToolCatalogConfiguration.powerSources.map(item => [
      item.name,
      item.id,
    ])
  ),
};

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const migratePrefill = (value: unknown): ArticlePrefill => {
  const item = value as ArticlePrefill & Record<string, string>;
  const { powerSource, toolGroup, toolType, impactType, ...current } = item;
  return {
    ...current,
    powerSourceId:
      item.powerSourceId || legacyNames.powerSources[powerSource] || 'battery',
    toolGroupId: item.toolGroupId || legacyNames.groups[toolGroup] || 'other',
    toolTypeId: item.toolTypeId || legacyNames.types[toolType] || 'other-tool',
    impactTypeId:
      item.impactTypeId ||
      legacyNames.impactTypes[impactType] ||
      'not-applicable',
  };
};

const inventorySeedSignature = () =>
  mockInventoryItems
    .map(
      item =>
        `${item.id}:${item.brand ?? ''}:${item.modelNumber ?? ''}:${item.powerSourceId}:${item.toolGroupId}:${item.toolTypeId}:${item.impactTypeId}`
    )
    .sort()
    .join('|');

const migrateInventoryItem = (
  value: unknown,
  enrichFromSeed = false
): InventoryItem => {
  const legacy = value as InventoryItem & {
    locationId?: string;
    quantity?: number;
  };
  const { locationId, quantity, ...item } = legacy;
  const seedItem = enrichFromSeed
    ? mockInventoryItems.find(candidate => candidate.id === item.id)
    : undefined;
  return {
    ...item,
    brand: item.brand || seedItem?.brand,
    modelNumber: item.modelNumber || seedItem?.modelNumber,
    allocations:
      item.allocations?.filter(allocation => allocation.quantity > 0) ??
      (locationId
        ? [{ locationId, quantity: Math.max(1, quantity ?? 1) }]
        : []),
    powerSourceId: item.powerSourceId || seedItem?.powerSourceId || '',
    toolGroupId: item.toolGroupId || seedItem?.toolGroupId || '',
    toolTypeId: item.toolTypeId || seedItem?.toolTypeId || '',
    impactTypeId: item.impactTypeId || seedItem?.impactTypeId || '',
  };
};

const migrateLocation = (value: unknown): InventoryLocation => {
  const legacy = value as InventoryLocation & {
    warehouse?: string;
    status?: string;
  };
  return {
    id: legacy.id,
    code: legacy.code,
    name: legacy.warehouse
      ? `${legacy.warehouse} / ${legacy.name}`
      : legacy.name,
    primaryContact: legacy.primaryContact ?? '',
    openedAt: legacy.openedAt ?? '',
    address: legacy.address ?? '',
  };
};

const migrateCategory = (value: unknown): InventoryCategory => {
  const category = value as InventoryCategory;
  if (category.id === 'cat-power' && category.name === 'Električni alati') {
    return {
      ...category,
      name: 'Pogonski alati',
      description: 'Alati sa električnim ili akumulatorskim pogonom',
    };
  }
  return category;
};

const readCollection = <T>(key: string, seed: T[]): T[] => {
  if (typeof window === 'undefined') return clone(seed);

  const stored = window.localStorage.getItem(key);
  if (stored) {
    try {
      let storedItems = JSON.parse(stored) as T[];
      if (key === STORAGE_KEYS.prefills) {
        storedItems = storedItems.map(item => migratePrefill(item)) as T[];
      }
      if (key === STORAGE_KEYS.inventory) {
        const signatureKey = `${key}.seed-signature`;
        const seedSignature = inventorySeedSignature();
        const enrichFromSeed =
          window.localStorage.getItem(signatureKey) !== seedSignature;
        storedItems = storedItems.map(item =>
          migrateInventoryItem(item, enrichFromSeed)
        ) as T[];
        if (enrichFromSeed) {
          window.localStorage.setItem(key, JSON.stringify(storedItems));
          window.localStorage.setItem(signatureKey, seedSignature);
        }
      }
      if (key === STORAGE_KEYS.locations) {
        storedItems = storedItems.map(item => migrateLocation(item)) as T[];
      }
      if (key === STORAGE_KEYS.categories) {
        storedItems = storedItems.map(item => migrateCategory(item)) as T[];
      }

      // Novi sistemski brendovi dopunjuju postojeći šifarnik, bez brisanja
      // korisničkih brendova i bez prepisivanja njihovih izmena.
      if (key === STORAGE_KEYS.brands && seed.length > 0) {
        const signatureKey = `${key}.seed-signature`;
        const seedSignature = (seed as Array<{ id: string }>)
          .map(item => item.id)
          .sort()
          .join('|');
        if (window.localStorage.getItem(signatureKey) !== seedSignature) {
          const storedById = new Map(
            (storedItems as Array<{ id: string }>).map(item => [item.id, item])
          );
          const seedIds = new Set(
            (seed as Array<{ id: string }>).map(item => item.id)
          );
          const mergedItems = [
            ...seed.map(seedItem => ({
              ...seedItem,
              ...(storedById.get((seedItem as { id: string }).id) ?? {}),
            })),
            ...(storedItems as Array<{ id: string }>).filter(
              item => !seedIds.has(item.id)
            ),
          ] as T[];
          window.localStorage.setItem(key, JSON.stringify(mergedItems));
          window.localStorage.setItem(signatureKey, seedSignature);
          return mergedItems;
        }
      }

      // Kada se statički katalog promeni, dopuni sistemska polja iz seed-a i
      // sačuvaj vrednosti koje je korisnik već izmenio u browseru.
      if (key === STORAGE_KEYS.prefills && seed.length > 0) {
        const signatureKey = `${key}.seed-signature`;
        const seedSignature = (
          seed as Array<{
            id: string;
            toolGroupId?: string;
            toolTypeId?: string;
            impactTypeId?: string;
            powerSourceId?: string;
          }>
        )
          .map(
            item =>
              `${item.id}:${item.powerSourceId ?? ''}:${item.toolGroupId ?? ''}:${item.toolTypeId ?? ''}:${item.impactTypeId ?? ''}`
          )
          .sort()
          .join('|');
        if (window.localStorage.getItem(signatureKey) !== seedSignature) {
          const storedById = new Map(
            (storedItems as Array<{ id: string }>).map(item => [item.id, item])
          );
          const seedIds = new Set(
            (seed as Array<{ id: string }>).map(item => item.id)
          );
          const mergedItems = [
            ...seed.map(seedItem => ({
              ...seedItem,
              ...(storedById.get((seedItem as { id: string }).id) ?? {}),
            })),
            ...(storedItems as Array<{ id: string }>).filter(
              item => !seedIds.has(item.id)
            ),
          ] as T[];
          window.localStorage.setItem(key, JSON.stringify(mergedItems));
          window.localStorage.setItem(signatureKey, seedSignature);
          return mergedItems;
        }
      }

      return storedItems;
    } catch {
      window.localStorage.removeItem(key);
    }
  }

  const initialData = clone(seed);
  window.localStorage.setItem(key, JSON.stringify(initialData));
  if (key === STORAGE_KEYS.prefills && seed.length > 0) {
    const seedSignature = (
      seed as Array<{
        id: string;
        toolGroupId?: string;
        toolTypeId?: string;
        impactTypeId?: string;
        powerSourceId?: string;
      }>
    )
      .map(
        item =>
          `${item.id}:${item.powerSourceId ?? ''}:${item.toolGroupId ?? ''}:${item.toolTypeId ?? ''}:${item.impactTypeId ?? ''}`
      )
      .sort()
      .join('|');
    window.localStorage.setItem(`${key}.seed-signature`, seedSignature);
  }
  if (key === STORAGE_KEYS.brands && seed.length > 0) {
    const seedSignature = (seed as Array<{ id: string }>)
      .map(item => item.id)
      .sort()
      .join('|');
    window.localStorage.setItem(`${key}.seed-signature`, seedSignature);
  }
  if (key === STORAGE_KEYS.inventory && seed.length > 0) {
    window.localStorage.setItem(
      `${key}.seed-signature`,
      inventorySeedSignature()
    );
  }
  return initialData;
};

const writeCollection = <T>(key: string, items: T[]) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(key, JSON.stringify(items));
  }
};

const createId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

interface ResourceOptions<T extends EntityRecord> {
  key: string;
  seed: T[];
  idPrefix: string;
  validate: (input: CreateInput<T>, items: T[], currentId?: string) => void;
  beforeRemove?: (id: string) => void;
  afterUpdate?: (previous: T, updated: T) => void;
}

const createResource = <T extends EntityRecord>({
  key,
  seed,
  idPrefix,
  validate,
  beforeRemove,
  afterUpdate,
}: ResourceOptions<T>): CrudResource<T> => ({
  async list() {
    return readCollection(key, seed);
  },
  async create(input) {
    const items = readCollection(key, seed);
    validate(input, items);
    const created = { ...input, id: createId(idPrefix) } as T;
    writeCollection(key, [...items, created]);
    return created;
  },
  async update(id, input) {
    const items = readCollection(key, seed);
    const existingIndex = items.findIndex(item => item.id === id);
    if (existingIndex < 0) throw new Error('Stavka više ne postoji.');

    validate(input, items, id);
    const updated = { ...input, id } as T;
    const nextItems = [...items];
    nextItems[existingIndex] = updated;
    writeCollection(key, nextItems);
    afterUpdate?.(items[existingIndex], updated);
    return updated;
  },
  async remove(id) {
    const items = readCollection(key, seed);
    if (!items.some(item => item.id === id)) return;
    beforeRemove?.(id);
    writeCollection(
      key,
      items.filter(item => item.id !== id)
    );
  },
});

const assertUnique = <T extends EntityRecord>(
  items: T[],
  currentId: string | undefined,
  getValue: (item: T) => string,
  value: string,
  message: string
) => {
  const normalizedValue = value.trim().toLocaleLowerCase('sr');
  if (
    items.some(
      item =>
        item.id !== currentId &&
        getValue(item).trim().toLocaleLowerCase('sr') === normalizedValue
    )
  ) {
    throw new Error(message);
  }
};

const inventoryUsesCategory = (id: string) =>
  readCollection(STORAGE_KEYS.inventory, mockInventoryItems).some(
    item => item.categoryId === id
  );

const inventoryUsesLocation = (id: string) =>
  readCollection(STORAGE_KEYS.inventory, mockInventoryItems).some(item =>
    item.allocations.some(allocation => allocation.locationId === id)
  );

const brandName = (id: string) =>
  readCollection(STORAGE_KEYS.brands, mockBrands).find(item => item.id === id)
    ?.name;

const brands = createResource<InventoryBrand>({
  key: STORAGE_KEYS.brands,
  seed: mockBrands,
  idPrefix: 'brand',
  validate: (input, items, currentId) => {
    const current = items.find(item => item.id === currentId);
    if (current && current.code !== input.code) {
      throw new Error('Šifra brenda je stabilna i ne može se menjati.');
    }
    assertUnique(
      items,
      currentId,
      item => item.code,
      input.code,
      'Brend sa ovom šifrom već postoji.'
    );
    assertUnique(
      items,
      currentId,
      item => item.name,
      input.name,
      'Brend sa ovim nazivom već postoji.'
    );
  },
  beforeRemove: id => {
    const name = brandName(id);
    if (
      name &&
      (readCollection(STORAGE_KEYS.inventory, mockInventoryItems).some(
        item => item.brand === name
      ) ||
        readCollection(STORAGE_KEYS.prefills, toolCatalogPrefills).some(
          item => item.brand === name
        ))
    ) {
      throw new Error('Brend se koristi i ne može biti obrisan.');
    }
  },
  // Artikli i prefill šabloni čuvaju naziv brenda, pa se preimenovanje prenosi.
  afterUpdate: (previous, updated) => {
    if (previous.name === updated.name) return;
    const rename = <T extends { brand?: string }>(item: T): T =>
      item.brand === previous.name ? { ...item, brand: updated.name } : item;
    writeCollection(
      STORAGE_KEYS.inventory,
      readCollection(STORAGE_KEYS.inventory, mockInventoryItems).map(rename)
    );
    writeCollection(
      STORAGE_KEYS.prefills,
      readCollection(STORAGE_KEYS.prefills, toolCatalogPrefills).map(rename)
    );
  },
});

const categories = createResource<InventoryCategory>({
  key: STORAGE_KEYS.categories,
  seed: mockCategories,
  idPrefix: 'cat',
  validate: (input, items, currentId) => {
    const current = items.find(item => item.id === currentId);
    if (current && current.code !== input.code) {
      throw new Error(
        'Šifra poslovne kategorije je stabilna i ne može se menjati.'
      );
    }
    assertUnique(
      items,
      currentId,
      item => item.code,
      input.code,
      'Poslovna kategorija sa ovom šifrom već postoji.'
    );
    assertUnique(
      items,
      currentId,
      item => item.name,
      input.name,
      'Poslovna kategorija sa ovim nazivom već postoji.'
    );
  },
  beforeRemove: id => {
    if (inventoryUsesCategory(id)) {
      throw new Error(
        'Poslovna kategorija se koristi u inventaru i ne može biti obrisana.'
      );
    }
  },
});

const locations = createResource<InventoryLocation>({
  key: STORAGE_KEYS.locations,
  seed: mockLocations,
  idPrefix: 'loc',
  validate: (input, items, currentId) => {
    const current = items.find(item => item.id === currentId);
    if (current && current.code !== input.code) {
      throw new Error('Šifra lokacije je stabilna i ne može se menjati.');
    }
    assertUnique(
      items,
      currentId,
      item => item.code,
      input.code,
      'Lokacija sa ovom šifrom već postoji.'
    );
  },
  beforeRemove: id => {
    if (inventoryUsesLocation(id)) {
      throw new Error(
        'Lokacija se koristi u inventaru i ne može biti obrisana.'
      );
    }
  },
});

const users = createResource<NolemontUser>({
  key: STORAGE_KEYS.users,
  seed: mockUsers,
  idPrefix: 'usr',
  validate: (input, items, currentId) => {
    assertUnique(
      items,
      currentId,
      item => item.email,
      input.email,
      'Korisnik sa ovom email adresom već postoji.'
    );
  },
});

const mergeConfigOptions = <T extends ToolFilterOption>(
  defaults: T[],
  saved: T[] = []
) => {
  const savedById = new Map(saved.map(item => [item.id, item]));
  const defaultIds = new Set(defaults.map(item => item.id));
  return [
    ...defaults.map(item => {
      const merged = { ...item, ...savedById.get(item.id) } as T;
      return {
        id: merged.id,
        code: merged.code || item.code,
        name: merged.name,
        description: merged.description ?? '',
        ...('groupId' in merged ? { groupId: merged.groupId } : {}),
      } as T;
    }),
    ...saved
      .filter(item => !defaultIds.has(item.id))
      .map(
        item =>
          ({
            id: item.id,
            code: item.code || item.id.replace(/-/g, '_').toUpperCase(),
            name: item.name,
            description: item.description ?? '',
            ...('groupId' in item ? { groupId: item.groupId } : {}),
          }) as T
      ),
  ];
};

const readToolCatalogConfig = (): ToolCatalogConfig => {
  if (typeof window === 'undefined')
    return clone(defaultToolCatalogConfiguration);
  const stored = window.localStorage.getItem(STORAGE_KEYS.toolCatalogConfig);
  if (!stored) return clone(defaultToolCatalogConfiguration);
  try {
    const saved = JSON.parse(stored) as Partial<ToolCatalogConfig>;
    return {
      groups: mergeConfigOptions(
        defaultToolCatalogConfiguration.groups,
        saved.groups
      ),
      types: mergeConfigOptions(
        defaultToolCatalogConfiguration.types,
        saved.types
      ),
      impactTypes: mergeConfigOptions(
        defaultToolCatalogConfiguration.impactTypes,
        saved.impactTypes
      ),
      powerSources: mergeConfigOptions(
        defaultToolCatalogConfiguration.powerSources,
        saved.powerSources
      ),
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEYS.toolCatalogConfig);
    return clone(defaultToolCatalogConfiguration);
  }
};

const assertValidOptions = (
  options: ToolFilterOption[],
  label: string,
  duplicateKey: (item: ToolFilterOption) => string = item => item.name
) => {
  const ids = new Set<string>();
  const names = new Set<string>();
  const codes = new Set<string>();
  options.forEach(item => {
    const name = item.name.trim();
    const code = item.code.trim().toUpperCase();
    if (!item.id || !code || !name)
      throw new Error(`${label}: šifra i naziv su obavezni.`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) {
      throw new Error(`${label}: ID mora biti lowercase kebab-case.`);
    }
    if (ids.has(item.id)) throw new Error(`${label}: ID mora biti jedinstven.`);
    if (codes.has(code)) throw new Error(`${label}: šifra već postoji.`);
    const normalizedName = duplicateKey({ ...item, name })
      .trim()
      .toLocaleLowerCase('sr');
    if (names.has(normalizedName)) {
      throw new Error(`${label}: naziv već postoji.`);
    }
    ids.add(item.id);
    codes.add(code);
    names.add(normalizedName);
  });
};

const validateToolCatalogConfig = (config: ToolCatalogConfig) => {
  assertValidOptions(config.groups, 'Funkcionalna grupa');
  assertValidOptions(
    config.types,
    'Tip alata',
    item => `${'groupId' in item ? String(item.groupId) : ''}:${item.name}`
  );
  assertValidOptions(config.impactTypes, 'Režim udara');
  assertValidOptions(config.powerSources, 'Izvor napajanja');
  const groupIds = new Set(config.groups.map(item => item.id));
  if (config.types.some(item => !groupIds.has(item.groupId))) {
    throw new Error('Svaki tip alata mora pripadati postojećoj grupi.');
  }
};

const toolCatalogConfigApi = {
  async get() {
    return readToolCatalogConfig();
  },
  async save(config: ToolCatalogConfig) {
    const normalized = clone(config);
    const current = readToolCatalogConfig();
    const currentCodes = new Map(
      [
        ...current.groups,
        ...current.types,
        ...current.impactTypes,
        ...current.powerSources,
      ].map(item => [item.id, item.code])
    );
    [
      ...normalized.groups,
      ...normalized.types,
      ...normalized.impactTypes,
      ...normalized.powerSources,
    ].forEach(item => {
      if (
        currentCodes.has(item.id) &&
        currentCodes.get(item.id) !== item.code
      ) {
        throw new Error('Šifra postojeće klasifikacije ne može se menjati.');
      }
      item.code = item.code.trim().toUpperCase();
      item.name = item.name.trim();
      item.description = item.description.trim();
    });
    validateToolCatalogConfig(normalized);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        STORAGE_KEYS.toolCatalogConfig,
        JSON.stringify(normalized)
      );
    }
    return normalized;
  },
  async reset() {
    const current = readToolCatalogConfig();
    const prefills = readCollection(STORAGE_KEYS.prefills, toolCatalogPrefills);
    const defaultIds = {
      groups: new Set(
        defaultToolCatalogConfiguration.groups.map(item => item.id)
      ),
      types: new Set(
        defaultToolCatalogConfiguration.types.map(item => item.id)
      ),
      impactTypes: new Set(
        defaultToolCatalogConfiguration.impactTypes.map(item => item.id)
      ),
      powerSources: new Set(
        defaultToolCatalogConfiguration.powerSources.map(item => item.id)
      ),
    };
    const usedCustomOption =
      current.groups.some(
        item =>
          !defaultIds.groups.has(item.id) &&
          prefills.some(prefill => prefill.toolGroupId === item.id)
      ) ||
      current.types.some(
        item =>
          !defaultIds.types.has(item.id) &&
          prefills.some(prefill => prefill.toolTypeId === item.id)
      ) ||
      current.impactTypes.some(
        item =>
          !defaultIds.impactTypes.has(item.id) &&
          prefills.some(prefill => prefill.impactTypeId === item.id)
      ) ||
      current.powerSources.some(
        item =>
          !defaultIds.powerSources.has(item.id) &&
          prefills.some(prefill => prefill.powerSourceId === item.id)
      );
    if (usedCustomOption) {
      throw new Error(
        'Podrazumevane vrednosti nije moguće vratiti dok katalog koristi ručno dodatu klasifikaciju.'
      );
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEYS.toolCatalogConfig);
    }
    return clone(defaultToolCatalogConfiguration);
  },
};

const prefillCrud = createResource<ArticlePrefill>({
  key: STORAGE_KEYS.prefills,
  seed: toolCatalogPrefills,
  idPrefix: 'prefill',
  validate: (input, items, currentId) => {
    assertUnique(
      items,
      currentId,
      item => `${item.brand}:${item.modelNumber}`,
      `${input.brand}:${input.modelNumber}`,
      'Prefill za ovaj brend i model već postoji.'
    );
    const config = readToolCatalogConfig();
    const type = config.types.find(item => item.id === input.toolTypeId);
    if (
      !config.groups.some(item => item.id === input.toolGroupId) ||
      !type ||
      type.groupId !== input.toolGroupId ||
      !config.impactTypes.some(item => item.id === input.impactTypeId) ||
      !config.powerSources.some(item => item.id === input.powerSourceId)
    ) {
      throw new Error(
        'Funkcionalna grupa, tip ili režim udara nisu ispravno podešeni.'
      );
    }
  },
});

const listInventory = async (query: InventoryQuery) => {
  const allItems = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  const search = query.search.trim().toLocaleLowerCase('sr');
  const filtered = allItems.filter(item => {
    const matchesSearch = [
      item.name,
      item.id,
      item.brand,
      item.modelNumber,
      item.catalogNumber,
      item.serialNumber,
      item.invoiceNumber,
    ]
      .join(' ')
      .toLocaleLowerCase('sr')
      .includes(search);
    const matchesCategory =
      query.categoryId === 'All' || item.categoryId === query.categoryId;
    const matchesLocation =
      query.locationId === 'All' ||
      item.allocations.some(
        allocation =>
          allocation.locationId === query.locationId && allocation.quantity > 0
      );
    const matchesStatus =
      query.status === 'All' || item.status === query.status;
    const matchesBrand = query.brand === 'All' || item.brand === query.brand;
    const matchesPower =
      query.powerSourceId === 'All' ||
      item.powerSourceId === query.powerSourceId;
    const matchesGroup =
      query.toolGroupId === 'All' || item.toolGroupId === query.toolGroupId;
    const matchesType =
      query.toolTypeId === 'All' || item.toolTypeId === query.toolTypeId;
    const matchesImpact =
      query.impactTypeId === 'All' || item.impactTypeId === query.impactTypeId;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesLocation &&
      matchesStatus &&
      matchesBrand &&
      matchesPower &&
      matchesGroup &&
      matchesType &&
      matchesImpact
    );
  });

  const sorted = [...filtered].sort((first, second) => {
    switch (query.sortBy) {
      case 'purchaseDateAsc':
        return Date.parse(first.purchaseDate) - Date.parse(second.purchaseDate);
      case 'nameAsc':
        return first.name.localeCompare(second.name, 'sr');
      case 'nameDesc':
        return second.name.localeCompare(first.name, 'sr');
      default:
        return Date.parse(second.purchaseDate) - Date.parse(first.purchaseDate);
    }
  });
  const start = query.page * query.rowsPerPage;

  return {
    items: sorted.slice(start, start + query.rowsPerPage),
    total: sorted.length,
    totalAll: allItems.length,
  };
};

const createInventoryItem = async (input: InventoryItem) => {
  const items = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  if (
    items.some(
      item =>
        item.id.toLocaleLowerCase('sr') === input.id.toLocaleLowerCase('sr')
    )
  ) {
    throw new Error('Artikal sa ovim identifikacionim brojem već postoji.');
  }
  if (
    input.allocations.length === 0 ||
    input.allocations.some(allocation => allocation.quantity <= 0)
  ) {
    throw new Error('Artikal mora imati početnu lokaciju i količinu.');
  }

  const created = {
    ...input,
    id: input.id.trim(),
    name: input.name.trim(),
    description: input.description?.trim() ?? '',
    serialNumber: input.serialNumber.trim(),
  };
  writeCollection(STORAGE_KEYS.inventory, [...items, created]);
  return created;
};

const getInventoryItem = async (id: string) => {
  const items = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  return items.find(item => item.id === id) ?? null;
};

const updateInventoryItem = async (id: string, input: InventoryItem) => {
  const items = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  const itemIndex = items.findIndex(item => item.id === id);
  if (itemIndex < 0) throw new Error('Artikal više ne postoji.');

  const updated = {
    ...input,
    id,
    name: input.name.trim(),
    description: input.description?.trim() ?? '',
    serialNumber: input.serialNumber.trim(),
  };
  const nextItems = [...items];
  nextItems[itemIndex] = updated;
  writeCollection(STORAGE_KEYS.inventory, nextItems);
  return updated;
};

const removeInventoryItem = async (id: string) => {
  const items = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  const item = items.find(current => current.id === id);
  if (!item) return;
  // Istorija premeštanja je nepromenljiva, pa se ne briše kaskadno.
  if (
    readCollection<ArticleTransfer>(STORAGE_KEYS.transfers, []).some(
      transfer => transfer.articleId === id
    )
  ) {
    throw new Error('Artikal ima istoriju premeštanja i ne može biti obrisan.');
  }
  if (item.status === 'In Use') {
    throw new Error('Artikal je trenutno u upotrebi i ne može biti obrisan.');
  }
  writeCollection(
    STORAGE_KEYS.inventory,
    items.filter(current => current.id !== id)
  );
};

const updateInventoryImage = async (id: string, file: File) => {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);
  const imagePath = await fileToStoredImage(file);
  // Inventar se čita tek nakon obrade slike da se ne pregazi novija izmena.
  const items = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  const itemIndex = items.findIndex(item => item.id === id);
  if (itemIndex < 0) throw new Error('Artikal više ne postoji.');
  const updated = { ...items[itemIndex], imagePath };
  const nextItems = [...items];
  nextItems[itemIndex] = updated;
  try {
    writeCollection(STORAGE_KEYS.inventory, nextItems);
  } catch {
    throw new Error('Slika nije sačuvana: nema dovoljno prostora u skladištu.');
  }
  return updated;
};

const listTransfers = async (query: TransferQuery = {}) => {
  const transfers = readCollection<ArticleTransfer>(STORAGE_KEYS.transfers, []);
  const articles = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  const search = query.search?.trim().toLocaleLowerCase('sr') ?? '';
  return transfers
    .filter(transfer => {
      const article = articles.find(item => item.id === transfer.articleId);
      const matchesSearch = search
        ? `${article?.name ?? ''} ${article?.brand ?? ''} ${article?.modelNumber ?? ''} ${transfer.note}`
            .toLocaleLowerCase('sr')
            .includes(search)
        : true;
      const matchesLocation =
        !query.locationId ||
        query.locationId === 'All' ||
        transfer.fromLocationId === query.locationId ||
        transfer.toLocationId === query.locationId;
      const matchesArticle =
        !query.articleId || transfer.articleId === query.articleId;
      const matchesFrom = !query.dateFrom || transfer.date >= query.dateFrom;
      const matchesTo = !query.dateTo || transfer.date <= query.dateTo;
      return (
        matchesSearch &&
        matchesLocation &&
        matchesArticle &&
        matchesFrom &&
        matchesTo
      );
    })
    .sort(
      (first, second) =>
        Date.parse(second.date) - Date.parse(first.date) ||
        Date.parse(second.createdAt) - Date.parse(first.createdAt)
    );
};

const createTransfer = async (input: CreateArticleTransfer) => {
  const inventory = readCollection(STORAGE_KEYS.inventory, mockInventoryItems);
  const transfers = readCollection<ArticleTransfer>(STORAGE_KEYS.transfers, []);
  const locations = readCollection(STORAGE_KEYS.locations, mockLocations);
  const articleIndex = inventory.findIndex(item => item.id === input.articleId);
  if (articleIndex < 0) throw new Error('Izabrani artikal ne postoji.');
  if (input.fromLocationId === input.toLocationId) {
    throw new Error('Izvorna i odredišna lokacija moraju biti različite.');
  }
  if (!locations.some(item => item.id === input.toLocationId)) {
    throw new Error('Odredišna lokacija ne postoji.');
  }
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
    throw new Error('Količina mora biti pozitivan ceo broj.');
  }
  const article = inventory[articleIndex];
  const source = article.allocations.find(
    allocation => allocation.locationId === input.fromLocationId
  );
  if (!source || source.quantity < input.quantity) {
    throw new Error('Na izvornoj lokaciji nema dovoljno komada.');
  }

  const allocations = article.allocations
    .map(allocation =>
      allocation.locationId === input.fromLocationId
        ? { ...allocation, quantity: allocation.quantity - input.quantity }
        : allocation.locationId === input.toLocationId
          ? { ...allocation, quantity: allocation.quantity + input.quantity }
          : allocation
    )
    .filter(allocation => allocation.quantity > 0);
  if (!allocations.some(item => item.locationId === input.toLocationId)) {
    allocations.push({
      locationId: input.toLocationId,
      quantity: input.quantity,
    });
  }
  const nextInventory = [...inventory];
  nextInventory[articleIndex] = { ...article, allocations };
  const transfer: ArticleTransfer = {
    ...input,
    id: createId('transfer'),
    note: input.note.trim(),
    createdBy: input.createdBy.trim() || 'Nolemont korisnik',
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const previousInventory = window.localStorage.getItem(
      STORAGE_KEYS.inventory
    );
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.inventory,
        JSON.stringify(nextInventory)
      );
      window.localStorage.setItem(
        STORAGE_KEYS.transfers,
        JSON.stringify([...transfers, transfer])
      );
    } catch (error) {
      if (previousInventory === null)
        window.localStorage.removeItem(STORAGE_KEYS.inventory);
      else
        window.localStorage.setItem(STORAGE_KEYS.inventory, previousInventory);
      throw error;
    }
  }
  return transfer;
};

export const mockNolemontApi: NolemontApi = {
  inventory: {
    list: listInventory,
    listAll: async () =>
      readCollection(STORAGE_KEYS.inventory, mockInventoryItems),
    get: getInventoryItem,
    create: createInventoryItem,
    update: updateInventoryItem,
    remove: removeInventoryItem,
    updateImage: updateInventoryImage,
  },
  transfers: {
    list: listTransfers,
    create: createTransfer,
  },
  users,
  locations,
  categories,
  brands,
  prefills: prefillCrud,
  toolCatalogConfig: toolCatalogConfigApi,
};
