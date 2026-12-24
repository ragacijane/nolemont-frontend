import { ToolFilterOption } from '@/app/nolemont/types';

export interface ToolCatalogFilterValues {
  brandId: string | 'All';
  powerSourceId: string | 'All';
  toolGroupId: string | 'All';
  toolTypeId: string | 'All';
  impactTypeId: string | 'All';
}

export interface FilterableTool {
  brandId: string;
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
}

export const matchesToolCatalogFilters = (
  item: FilterableTool,
  filters: ToolCatalogFilterValues
) =>
  (filters.brandId === 'All' || item.brandId === filters.brandId) &&
  (filters.powerSourceId === 'All' ||
    item.powerSourceId === filters.powerSourceId) &&
  (filters.toolGroupId === 'All' || item.toolGroupId === filters.toolGroupId) &&
  (filters.toolTypeId === 'All' || item.toolTypeId === filters.toolTypeId) &&
  (filters.impactTypeId === 'All' ||
    item.impactTypeId === filters.impactTypeId);

export const sortToolOptions = <T extends ToolFilterOption>(items: T[]) =>
  [...items].sort((first, second) =>
    first.name.localeCompare(second.name, 'sr')
  );

export const getToolOptionName = (options: ToolFilterOption[], id: string) =>
  options.find(item => item.id === id)?.name ?? id;
