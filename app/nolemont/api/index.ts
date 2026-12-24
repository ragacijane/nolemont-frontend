import { NolemontApi } from './contracts';
import { httpLocations, httpUsers, listRoles } from './httpAdministration';
import { getToolCatalogConfig, httpCatalog, httpPrefills } from './httpCatalog';
import {
  httpDeliveryNotes,
  httpInventory,
  httpTransfers,
} from './httpInventory';

/** The only entry point for data; everything comes from the backend. */
export const nolemontApi: NolemontApi = {
  inventory: httpInventory,
  transfers: httpTransfers,
  deliveryNotes: httpDeliveryNotes,
  users: httpUsers,
  roles: { list: listRoles },
  locations: httpLocations,
  ...httpCatalog,
  prefills: httpPrefills,
  toolCatalogConfig: { get: getToolCatalogConfig },
};

export type { CrudResource, NolemontApi } from './contracts';
