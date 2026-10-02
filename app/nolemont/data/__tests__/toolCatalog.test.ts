import { existsSync } from 'fs';
import { join } from 'path';
import { toolCatalogPrefills } from '@/app/nolemont/data/toolCatalog';
import {
  createStableToolOptionId,
  defaultToolCatalogConfiguration,
  sortToolOptions,
} from '@/app/nolemont/data/toolCatalogConfiguration';
import {
  ToolCatalogFilterValues,
  matchesToolCatalogFilters,
} from '@/app/nolemont/data/toolCatalogFilters';

describe('toolCatalogPrefills', () => {
  it('contains 348 valid and unique records with stable references', () => {
    const { groups, types, impactTypes, powerSources } =
      defaultToolCatalogConfiguration;
    const groupIds = new Set(groups.map(item => item.id));
    const impactIds = new Set(impactTypes.map(item => item.id));
    const powerIds = new Set(powerSources.map(item => item.id));
    const typeById = new Map(types.map(item => [item.id, item]));
    const ids = new Set<string>();
    const models = new Set<string>();

    expect(toolCatalogPrefills).toHaveLength(348);
    toolCatalogPrefills.forEach(item => {
      const modelKey = `${item.brand}:${item.modelNumber}`.toLowerCase();
      expect(ids.has(item.id)).toBe(false);
      expect(models.has(modelKey)).toBe(false);
      expect(['Makita', 'Hilti']).toContain(item.brand);
      expect(groupIds.has(item.toolGroupId)).toBe(true);
      expect(typeById.get(item.toolTypeId)?.groupId).toBe(item.toolGroupId);
      expect(impactIds.has(item.impactTypeId)).toBe(true);
      expect(powerIds.has(item.powerSourceId)).toBe(true);
      expect('toolGroup' in item).toBe(false);
      expect('toolType' in item).toBe(false);
      expect('impactType' in item).toBe(false);
      expect(item.categoryId).toBe('cat-power');
      expect(existsSync(join(process.cwd(), 'public', item.imagePath))).toBe(
        true
      );
      ids.add(item.id);
      models.add(modelKey);
    });
  });

  it('has the complete default configuration', () => {
    expect(defaultToolCatalogConfiguration.groups).toHaveLength(8);
    expect(defaultToolCatalogConfiguration.types).toHaveLength(48);
    expect(defaultToolCatalogConfiguration.impactTypes).toHaveLength(4);
    expect(defaultToolCatalogConfiguration.powerSources).toHaveLength(2);
  });

  it('keeps the expected classification distribution', () => {
    const countBy = (field: 'toolGroupId' | 'impactTypeId') =>
      toolCatalogPrefills.reduce<Record<string, number>>((counts, item) => {
        counts[item[field]] = (counts[item[field]] ?? 0) + 1;
        return counts;
      }, {});

    expect(countBy('toolGroupId')).toEqual({
      'drilling-fastening': 129,
      'hammer-demolition': 71,
      'sawing-cutting': 72,
      'grinding-polishing': 43,
      'multi-tools': 12,
      'dust-extraction': 3,
      other: 18,
    });
    expect(countBy('impactTypeId')).toEqual({
      'no-impact': 60,
      impact: 69,
      hammer: 71,
      'not-applicable': 148,
    });
  });

  it.each([
    ['DDF482', 'drill-driver', 'no-impact'],
    ['DTD173', 'impact-driver', 'impact'],
    ['DTW300', 'impact-wrench', 'impact'],
    ['DHR400', 'sds-max-hammer', 'hammer'],
  ])('classifies %s correctly', (model, toolTypeId, impactTypeId) => {
    expect(
      toolCatalogPrefills.find(item => item.modelNumber === model)
    ).toMatchObject({ toolTypeId, impactTypeId });
  });

  it('applies individual and combined catalog filters with AND logic', () => {
    const all: ToolCatalogFilterValues = {
      brand: 'All',
      powerSourceId: 'All',
      toolGroupId: 'All',
      toolTypeId: 'All',
      impactTypeId: 'All',
    };
    const filter = (values: Partial<ToolCatalogFilterValues>) =>
      toolCatalogPrefills.filter(item =>
        matchesToolCatalogFilters(item, { ...all, ...values })
      );

    expect(filter({ brand: 'Makita' })).toHaveLength(192);
    expect(filter({ powerSourceId: 'corded' })).toHaveLength(105);
    expect(filter({ toolGroupId: 'hammer-demolition' })).toHaveLength(71);
    expect(filter({ impactTypeId: 'impact' })).toHaveLength(69);
    const combined = filter({
      brand: 'Makita',
      powerSourceId: 'battery',
      toolGroupId: 'drilling-fastening',
      toolTypeId: 'drill-driver',
      impactTypeId: 'no-impact',
    });
    expect(combined.length).toBeGreaterThan(0);
    expect(combined.every(item => item.toolTypeId === 'drill-driver')).toBe(
      true
    );
    expect(filter({})).toHaveLength(348);
  });
});

describe('tool catalog configuration helpers', () => {
  it('creates stable unique kebab-case ids and sorts deterministically', () => {
    expect(createStableToolOptionId('  Merni čekići  ', [])).toBe(
      'merni-cekici'
    );
    expect(createStableToolOptionId('Merni čekići', ['merni-cekici'])).toBe(
      'merni-cekici-2'
    );
    expect(
      sortToolOptions([
        { id: 'b', code: 'B', name: 'Žaga', description: '' },
        { id: 'a', code: 'A', name: 'Bušilica', description: '' },
      ]).map(item => item.id)
    ).toEqual(['a', 'b']);
  });
});
