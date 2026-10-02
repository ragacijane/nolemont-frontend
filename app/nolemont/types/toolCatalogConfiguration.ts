import { EntityRecord } from './common';

export interface ToolFilterOption extends EntityRecord {
  code: string;
  name: string;
  description: string;
}

export interface ToolGroupConfig extends ToolFilterOption {}

export interface ToolTypeConfig extends ToolFilterOption {
  groupId: string;
}

export interface ToolCatalogConfig {
  groups: ToolGroupConfig[];
  types: ToolTypeConfig[];
  impactTypes: ToolFilterOption[];
  powerSources: ToolFilterOption[];
}
