import { NolemontApi } from './contracts';
import { mockNolemontApi } from './mockNolemontApi';

/**
 * Jedina ulazna tačka za podatke u Nolemont modulima.
 * Kada backend bude spreman, ovde se mock adapter menja HTTP adapterom koji
 * implementira isti NolemontApi ugovor.
 */
export const nolemontApi: NolemontApi = mockNolemontApi;

export type { CrudResource, NolemontApi } from './contracts';
