import { NolemontApi } from './contracts';
import { httpLocations, LOCATION_IN_USE_MESSAGE } from './httpNolemontApi';
import { inventoryUsesLocation, mockNolemontApi } from './mockNolemontApi';

/**
 * Jedina ulazna tačka za podatke u Nolemont modulima.
 * Lokacije dolaze sa backenda; ostali resursi su i dalje mock (localStorage)
 * dok se ne prebace na HTTP adapter koji implementira isti NolemontApi ugovor.
 */
export const nolemontApi: NolemontApi = {
  ...mockNolemontApi,
  locations: {
    ...httpLocations,
    async remove(id) {
      // Mock inventar još nije na backendu, pa backend ne zna za njegove
      // raspodele; brisanje se zato prvo proverava ovde.
      if (inventoryUsesLocation(id)) {
        throw new Error(LOCATION_IN_USE_MESSAGE);
      }
      await httpLocations.remove(id);
    },
  },
};

export type { CrudResource, NolemontApi } from './contracts';
