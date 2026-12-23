import { nolemontApi } from '@/app/nolemont/api';
import { httpLocations } from '@/app/nolemont/api/httpNolemontApi';
import { mockNolemontApi } from '@/app/nolemont/api/mockNolemontApi';
import { CENTRAL_WAREHOUSE_LOCATION_ID } from '@/app/nolemont/constants';
import { toolCatalogPrefills } from '@/app/nolemont/data/toolCatalog';
import { mockInventoryItems } from '@/app/nolemont/data/mockData';

jest.mock('@/app/nolemont/utils/imageUpload', () => ({
  ...jest.requireActual('@/app/nolemont/utils/imageUpload'),
  fileToStoredImage: jest.fn(async () => 'data:image/webp;base64,TESTIMAGE'),
}));

jest.mock('@/app/nolemont/api/httpNolemontApi', () => ({
  ...jest.requireActual('@/app/nolemont/api/httpNolemontApi'),
  httpLocations: {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

const SITE_LOCATION_ID = '8987de30-5694-531a-afbc-a0e5a3094057';
const mockedHttpLocations = httpLocations as jest.Mocked<typeof httpLocations>;

describe('mockNolemontApi', () => {
  const filterDefaults = {
    brand: 'All',
    powerSourceId: 'All',
    toolGroupId: 'All',
    toolTypeId: 'All',
    impactTypeId: 'All',
  } as const;
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    mockedHttpLocations.list.mockResolvedValue([
      {
        id: CENTRAL_WAREHOUSE_LOCATION_ID,
        code: 'CM',
        name: 'Centralni magacin',
        primaryContact: '',
        openedAt: '',
        address: '',
      },
      {
        id: SITE_LOCATION_ID,
        code: 'TI-BOYSEN',
        name: 'TI_Boysen',
        primaryContact: '',
        openedAt: '',
        address: '',
      },
    ]);
  });

  it('creates and updates a category through the API contract', async () => {
    const created = await mockNolemontApi.categories.create({
      code: 'NOV',
      name: 'Nova kategorija',
      description: 'Test kategorija',
    });

    await mockNolemontApi.categories.update(created.id, {
      code: 'NOV',
      name: 'Izmenjena kategorija',
      description: 'Izmenjen opis',
    });

    const categories = await mockNolemontApi.categories.list();
    expect(categories).toContainEqual({
      ...created,
      name: 'Izmenjena kategorija',
      description: 'Izmenjen opis',
    });
    await expect(
      mockNolemontApi.categories.update(created.id, {
        code: 'DRUGA',
        name: 'Izmenjena kategorija',
        description: 'Izmenjen opis',
      })
    ).rejects.toThrow('stabilna');
  });

  it('does not allow deleting reference data used by inventory', async () => {
    await expect(
      mockNolemontApi.categories.remove('cat-power')
    ).rejects.toThrow('Poslovna kategorija se koristi u inventaru');
    await expect(
      nolemontApi.locations.remove(CENTRAL_WAREHOUSE_LOCATION_ID)
    ).rejects.toThrow('Lokacija se koristi u inventaru');
    expect(mockedHttpLocations.remove).not.toHaveBeenCalled();
  });

  it('deletes an unused location through the backend', async () => {
    mockedHttpLocations.remove.mockResolvedValueOnce();

    await nolemontApi.locations.remove(SITE_LOCATION_ID);

    expect(mockedHttpLocations.remove).toHaveBeenCalledWith(SITE_LOCATION_ID);
  });

  it('rejects a transfer to a location the backend does not know', async () => {
    await expect(
      mockNolemontApi.transfers.create({
        articleId: 'NM-001',
        fromLocationId: CENTRAL_WAREHOUSE_LOCATION_ID,
        toLocationId: '00000000-0000-0000-0000-000000000000',
        quantity: 1,
        date: '2026-09-21',
        note: '',
        createdBy: 'Tester',
      })
    ).rejects.toThrow('Odredišna lokacija ne postoji.');
  });

  it('filters and paginates inventory', async () => {
    const result = await mockNolemontApi.inventory.list({
      search: 'Bosch',
      categoryId: 'cat-power',
      locationId: 'All',
      status: 'All',
      sortBy: 'nameAsc',
      page: 0,
      rowsPerPage: 5,
      ...filterDefaults,
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe('NM-001');
    expect(result.total).toBe(1);
    expect(result.totalAll).toBeGreaterThan(result.total);
  });

  it('keeps every seeded article connected to an existing brand and category', async () => {
    const [articles, brands, categories] = await Promise.all([
      mockNolemontApi.inventory.listAll(),
      mockNolemontApi.brands.list(),
      mockNolemontApi.categories.list(),
    ]);
    const brandNames = new Set(brands.map(item => item.name));
    const categoryIds = new Set(categories.map(item => item.id));

    expect(
      articles.every(item => item.brand && brandNames.has(item.brand))
    ).toBe(true);
    expect(articles.every(item => categoryIds.has(item.categoryId))).toBe(true);
    expect(brandNames.has('DeWalt')).toBe(true);
  });

  it('enriches legacy seeded articles with brand and technical classification', async () => {
    const bosch = mockInventoryItems.find(item => item.id === 'NM-001');
    localStorage.setItem(
      'nolemont.inventory.v2',
      JSON.stringify([
        {
          ...bosch,
          brand: undefined,
          modelNumber: undefined,
          powerSourceId: '',
          toolGroupId: '',
          toolTypeId: '',
          impactTypeId: '',
        },
      ])
    );

    expect(await mockNolemontApi.inventory.get('NM-001')).toMatchObject({
      brand: 'Bosch',
      modelNumber: 'GBH 2-26',
      powerSourceId: 'corded',
      toolGroupId: 'hammer-demolition',
      toolTypeId: 'sds-plus-hammer',
      impactTypeId: 'hammer',
    });
  });

  it('rejects duplicate user email addresses', async () => {
    await expect(
      mockNolemontApi.users.create({
        firstName: 'Drugi',
        lastName: 'Admin',
        email: 'ADMIN@nolemont.rs',
        role: 'Administrator',
        status: 'Aktivan',
      })
    ).rejects.toThrow('email adresom već postoji');
  });

  it('creates an inventory item and finds it by its identifier', async () => {
    await mockNolemontApi.inventory.create({
      id: 'NM-CUSTOM-01',
      name: 'Ručni unos alata',
      brand: 'Drugi brend',
      modelNumber: 'CUSTOM-100',
      catalogNumber: '',
      categoryId: 'cat-power',
      allocations: [{ locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 3 }],
      powerSourceId: '',
      toolGroupId: '',
      toolTypeId: '',
      impactTypeId: '',
      purchaseDate: '2026-09-20',
      vendor: '',
      invoiceNumber: '',
      serialNumber: 'SER-001',
      status: 'Available',
    });

    const result = await mockNolemontApi.inventory.list({
      search: 'NM-CUSTOM-01',
      categoryId: 'All',
      locationId: 'All',
      status: 'All',
      sortBy: 'nameAsc',
      page: 0,
      rowsPerPage: 10,
      ...filterDefaults,
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].modelNumber).toBe('CUSTOM-100');

    await mockNolemontApi.inventory.update('NM-CUSTOM-01', {
      ...result.items[0],
      status: 'In Use',
    });

    const updated = await mockNolemontApi.inventory.get('NM-CUSTOM-01');
    expect(updated).toMatchObject({
      id: 'NM-CUSTOM-01',
      allocations: [{ locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 3 }],
      status: 'In Use',
    });
  });

  it('keeps stable classification ids when a display name changes', async () => {
    const config = await mockNolemontApi.toolCatalogConfig.get();
    const renamed = {
      ...config,
      groups: config.groups.map(item =>
        item.id === 'drilling-fastening'
          ? { ...item, name: 'Bušilice i zavrtači' }
          : item
      ),
    };

    await mockNolemontApi.toolCatalogConfig.save(renamed);
    const saved = await mockNolemontApi.toolCatalogConfig.get();

    expect(
      saved.groups.find(item => item.id === 'drilling-fastening')?.name
    ).toBe('Bušilice i zavrtači');
    expect(
      toolCatalogPrefills.some(
        item => item.toolGroupId === 'drilling-fastening'
      )
    ).toBe(true);
  });

  it('supports custom groups/types and restores unused overrides', async () => {
    const config = await mockNolemontApi.toolCatalogConfig.get();
    await mockNolemontApi.toolCatalogConfig.save({
      ...config,
      groups: [
        ...config.groups,
        {
          id: 'measuring-tools',
          code: 'MEASURING_TOOLS',
          name: 'Merni alati',
          description: '',
        },
      ],
      types: [
        ...config.types,
        {
          id: 'laser-level',
          groupId: 'measuring-tools',
          code: 'LASER_LEVEL',
          name: 'Laserski nivelir',
          description: '',
        },
      ],
    });

    const custom = await mockNolemontApi.toolCatalogConfig.get();
    expect(custom.groups.some(item => item.id === 'measuring-tools')).toBe(
      true
    );
    expect(custom.types.find(item => item.id === 'laser-level')?.groupId).toBe(
      'measuring-tools'
    );

    const reset = await mockNolemontApi.toolCatalogConfig.reset();
    expect(reset.groups.some(item => item.id === 'measuring-tools')).toBe(
      false
    );
    expect(reset.groups).toHaveLength(8);
  });

  it('migrates legacy display values stored for prefills to stable ids', async () => {
    const seed = toolCatalogPrefills[0];
    localStorage.setItem(
      'nolemont.prefills.v1',
      JSON.stringify([
        {
          ...seed,
          powerSourceId: undefined,
          toolGroupId: undefined,
          toolTypeId: undefined,
          impactTypeId: undefined,
          powerSource: 'Akumulatorski',
          toolGroup: 'Brušenje i poliranje',
          toolType: 'Ugaona brusilica',
          impactType: 'Nije primenljivo',
        },
      ])
    );

    const migrated = (await mockNolemontApi.prefills.list()).find(
      item => item.id === seed.id
    );
    expect(migrated).toMatchObject({
      powerSourceId: 'battery',
      toolGroupId: 'grinding-polishing',
      toolTypeId: 'angle-grinder',
      impactTypeId: 'not-applicable',
    });
    expect(migrated && 'toolGroup' in migrated).toBe(false);
  });

  it('atomically moves stock and keeps immutable transfer history', async () => {
    const before = await mockNolemontApi.inventory.get('NM-001');
    expect(before?.allocations).toContainEqual({
      locationId: CENTRAL_WAREHOUSE_LOCATION_ID,
      quantity: 6,
    });

    const transfer = await mockNolemontApi.transfers.create({
      articleId: 'NM-001',
      fromLocationId: CENTRAL_WAREHOUSE_LOCATION_ID,
      toLocationId: SITE_LOCATION_ID,
      quantity: 2,
      date: '2026-09-21',
      note: 'Test premeštaj',
      createdBy: 'Tester',
    });

    const after = await mockNolemontApi.inventory.get('NM-001');
    expect(after?.allocations).toEqual(
      expect.arrayContaining([
        { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 4 },
        { locationId: SITE_LOCATION_ID, quantity: 2 },
      ])
    );
    expect(
      await mockNolemontApi.transfers.list({ articleId: 'NM-001' })
    ).toContainEqual(transfer);
    await expect(
      mockNolemontApi.transfers.create({
        articleId: 'NM-001',
        fromLocationId: CENTRAL_WAREHOUSE_LOCATION_ID,
        toLocationId: SITE_LOCATION_ID,
        quantity: 99,
        date: '2026-09-21',
        note: '',
        createdBy: 'Tester',
      })
    ).rejects.toThrow('nema dovoljno');
  });

  it('keeps a 10-item model distributed 5/5 without duplicating totals', async () => {
    await mockNolemontApi.inventory.create({
      id: 'NM-DDF482',
      name: 'Akumulatorska bušilica-odvijač',
      brand: 'Makita',
      modelNumber: 'DDF482',
      catalogNumber: '',
      categoryId: 'cat-power',
      allocations: [
        { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 10 },
      ],
      powerSourceId: 'battery',
      toolGroupId: 'drilling-fastening',
      toolTypeId: 'drill-driver',
      impactTypeId: 'no-impact',
      purchaseDate: '2026-09-21',
      vendor: '',
      invoiceNumber: '',
      serialNumber: '',
      status: 'Available',
    });
    await mockNolemontApi.transfers.create({
      articleId: 'NM-DDF482',
      fromLocationId: CENTRAL_WAREHOUSE_LOCATION_ID,
      toLocationId: SITE_LOCATION_ID,
      quantity: 5,
      date: '2026-09-21',
      note: '',
      createdBy: 'Tester',
    });

    const article = await mockNolemontApi.inventory.get('NM-DDF482');
    expect(article?.allocations).toEqual([
      { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 5 },
      { locationId: SITE_LOCATION_ID, quantity: 5 },
    ]);
    expect(
      article?.allocations.reduce((sum, row) => sum + row.quantity, 0)
    ).toBe(10);
  });

  describe('article deletion', () => {
    const article = {
      id: 'NM-DEL-01',
      name: 'Alat za brisanje',
      brand: 'Makita',
      modelNumber: 'DEL-1',
      categoryId: 'cat-power',
      allocations: [{ locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 2 }],
      powerSourceId: '',
      toolGroupId: '',
      toolTypeId: '',
      impactTypeId: '',
      purchaseDate: '2026-09-21',
      vendor: '',
      invoiceNumber: '',
      serialNumber: '',
      status: 'Available' as const,
    };

    it('removes an article without history', async () => {
      await mockNolemontApi.inventory.create(article);
      await mockNolemontApi.inventory.remove(article.id);
      expect(await mockNolemontApi.inventory.get(article.id)).toBeNull();
    });

    it('does not cascade-delete transfer history', async () => {
      await mockNolemontApi.inventory.create(article);
      await mockNolemontApi.transfers.create({
        articleId: article.id,
        fromLocationId: CENTRAL_WAREHOUSE_LOCATION_ID,
        toLocationId: SITE_LOCATION_ID,
        quantity: 1,
        date: '2026-09-21',
        note: '',
        createdBy: 'Tester',
      });

      await expect(
        mockNolemontApi.inventory.remove(article.id)
      ).rejects.toThrow('istoriju premeštanja');
      expect(await mockNolemontApi.inventory.get(article.id)).not.toBeNull();
      expect(
        await mockNolemontApi.transfers.list({ articleId: article.id })
      ).toHaveLength(1);
    });

    it('does not delete an article that is currently in use', async () => {
      await mockNolemontApi.inventory.create({
        ...article,
        status: 'In Use',
      });
      await expect(
        mockNolemontApi.inventory.remove(article.id)
      ).rejects.toThrow('u upotrebi');
    });
  });

  describe('article image upload', () => {
    it('stores the processed image on the article', async () => {
      const file = new File(['x'], 'alat.png', { type: 'image/png' });
      const updated = await mockNolemontApi.inventory.updateImage(
        'NM-001',
        file
      );
      expect(updated.imagePath).toBe('data:image/webp;base64,TESTIMAGE');
      expect((await mockNolemontApi.inventory.get('NM-001'))?.imagePath).toBe(
        updated.imagePath
      );
    });

    it('rejects unsupported files and unknown articles', async () => {
      await expect(
        mockNolemontApi.inventory.updateImage(
          'NM-001',
          new File(['x'], 'alat.gif', { type: 'image/gif' })
        )
      ).rejects.toThrow('JPG, PNG i WebP');
      await expect(
        mockNolemontApi.inventory.updateImage(
          'NE-POSTOJI',
          new File(['x'], 'alat.png', { type: 'image/png' })
        )
      ).rejects.toThrow('ne postoji');
    });
  });

  describe('brands', () => {
    it('seeds catalog and inventory brands', async () => {
      const brands = await mockNolemontApi.brands.list();
      expect(brands.map(item => item.name)).toEqual(
        expect.arrayContaining([
          'Makita',
          'Hilti',
          'Bosch',
          'Milwaukee',
          'DeWalt',
          'Wacker Neuson',
        ])
      );
    });

    it('renames a brand on articles and prefills but keeps its code stable', async () => {
      await mockNolemontApi.inventory.create({
        id: 'NM-BRAND-01',
        name: 'Bušilica',
        brand: 'Makita',
        modelNumber: 'DDF482',
        categoryId: 'cat-power',
        allocations: [
          { locationId: CENTRAL_WAREHOUSE_LOCATION_ID, quantity: 1 },
        ],
        powerSourceId: '',
        toolGroupId: '',
        toolTypeId: '',
        impactTypeId: '',
        purchaseDate: '2026-09-21',
        vendor: '',
        invoiceNumber: '',
        serialNumber: '',
        status: 'Available',
      });
      const makita = (await mockNolemontApi.brands.list())[0];

      await mockNolemontApi.brands.update(makita.id, {
        code: makita.code,
        name: 'Makita Professional',
        description: makita.description,
      });

      expect((await mockNolemontApi.inventory.get('NM-BRAND-01'))?.brand).toBe(
        'Makita Professional'
      );
      const prefills = await mockNolemontApi.prefills.list();
      expect(prefills.some(item => item.brand === 'Makita')).toBe(false);
      expect(prefills.some(item => item.brand === 'Makita Professional')).toBe(
        true
      );
      await expect(
        mockNolemontApi.brands.update(makita.id, {
          code: 'DRUGA',
          name: 'Makita Professional',
          description: '',
        })
      ).rejects.toThrow('stabilna');
    });

    it('rejects duplicate names and deleting a brand that is in use', async () => {
      const [makita, hilti] = await mockNolemontApi.brands.list();
      await expect(
        mockNolemontApi.brands.update(hilti.id, {
          code: hilti.code,
          name: 'makita',
          description: '',
        })
      ).rejects.toThrow('ovim nazivom');
      await expect(mockNolemontApi.brands.remove(makita.id)).rejects.toThrow(
        'ne može biti obrisan'
      );
    });
  });
});
