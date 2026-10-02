export interface ToolCatalogFilterValues {
  brand: string | 'All';
  powerSourceId: string | 'All';
  toolGroupId: string | 'All';
  toolTypeId: string | 'All';
  impactTypeId: string | 'All';
}

export interface FilterableTool {
  brand: string;
  powerSourceId: string;
  toolGroupId: string;
  toolTypeId: string;
  impactTypeId: string;
}

export const matchesToolCatalogFilters = (
  item: FilterableTool,
  filters: ToolCatalogFilterValues
) =>
  (filters.brand === 'All' || item.brand === filters.brand) &&
  (filters.powerSourceId === 'All' ||
    item.powerSourceId === filters.powerSourceId) &&
  (filters.toolGroupId === 'All' || item.toolGroupId === filters.toolGroupId) &&
  (filters.toolTypeId === 'All' || item.toolTypeId === filters.toolTypeId) &&
  (filters.impactTypeId === 'All' ||
    item.impactTypeId === filters.impactTypeId);
