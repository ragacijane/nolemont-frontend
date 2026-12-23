import { AxiosError } from 'axios';
import { axiosInstance } from '@/app/backend.instance';
import type { components } from '@/core/api-types/nolemont.generated';
import { CreateInput, InventoryLocation } from '@/app/nolemont/types';
import { CrudResource } from './contracts';

type LocationResponseDto = components['schemas']['LocationResponseDto'];
type CreateLocationDto = components['schemas']['CreateLocationDto'];
type UpdateLocationDto = components['schemas']['UpdateLocationDto'];

const LOCATIONS_PATH = '/locations';

const toInventoryLocation = (
  location: LocationResponseDto
): InventoryLocation => ({
  id: location.id,
  code: location.code,
  name: location.name,
  primaryContact: location.primaryContact ?? '',
  openedAt: location.openedAt ?? '',
  address: location.address ?? '',
});

const toLocationPayload = (
  input: CreateInput<InventoryLocation>
): CreateLocationDto & UpdateLocationDto => ({
  code: input.code.trim(),
  name: input.name.trim(),
  primaryContact: input.primaryContact?.trim() ?? '',
  address: input.address?.trim() ?? '',
  openedAt: input.openedAt ? input.openedAt : null,
});

/**
 * Pretvara HTTP grešku u Error sa porukom koju ekrani prikazuju korisniku
 * (isto ponašanje kao mock adapter koji baca Error).
 */
const toUserError = (
  error: unknown,
  messages: Partial<Record<number, string>>
): Error => {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const mapped = status ? messages[status] : undefined;
    if (mapped) return new Error(mapped);
    const data = error.response?.data as { message?: unknown } | undefined;
    if (typeof data?.message === 'string' && data.message) {
      return new Error(data.message);
    }
  }
  return error instanceof Error ? error : new Error('Zahtev nije uspeo.');
};

const NOT_FOUND_MESSAGE = 'Stavka više ne postoji.';
const DUPLICATE_CODE_MESSAGE = 'Lokacija sa ovom šifrom već postoji.';
export const LOCATION_IN_USE_MESSAGE =
  'Lokacija se koristi u inventaru i ne može biti obrisana.';

export const httpLocations: CrudResource<InventoryLocation> = {
  async list() {
    const { data } =
      await axiosInstance.get<LocationResponseDto[]>(LOCATIONS_PATH);
    return data.map(toInventoryLocation);
  },
  async create(input) {
    try {
      const { data } = await axiosInstance.post<LocationResponseDto>(
        LOCATIONS_PATH,
        toLocationPayload(input) satisfies CreateLocationDto,
        { skipErrorToast: true }
      );
      return toInventoryLocation(data);
    } catch (error) {
      throw toUserError(error, { 409: DUPLICATE_CODE_MESSAGE });
    }
  },
  async update(id, input) {
    try {
      const { data } = await axiosInstance.patch<LocationResponseDto>(
        `${LOCATIONS_PATH}/${id}`,
        toLocationPayload(input) satisfies UpdateLocationDto,
        { skipErrorToast: true }
      );
      return toInventoryLocation(data);
    } catch (error) {
      throw toUserError(error, {
        404: NOT_FOUND_MESSAGE,
        409: DUPLICATE_CODE_MESSAGE,
      });
    }
  },
  async remove(id) {
    try {
      await axiosInstance.delete(`${LOCATIONS_PATH}/${id}`, {
        skipErrorToast: true,
      });
    } catch (error) {
      // Lokacija koja je već obrisana tretira se kao uspešno brisanje,
      // isto kao u mock adapteru.
      if (error instanceof AxiosError && error.response?.status === 404) {
        return;
      }
      throw toUserError(error, { 409: LOCATION_IN_USE_MESSAGE });
    }
  },
};
