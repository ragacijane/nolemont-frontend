import { getRoleLabel } from '@/core/helpers/getRoleLabel';
import type { components } from '@/core/api-types/nolemont.generated';
import {
  CreateInput,
  InventoryLocation,
  NolemontRole,
  NolemontUser,
} from '@/app/nolemont/types';
import { CrudResource, NolemontApi } from './contracts';
import { removeRequest, request } from './httpRequest';

type Schemas = components['schemas'];

const toInventoryLocation = (
  location: Schemas['LocationResponseDto']
): InventoryLocation => ({
  id: location.id,
  code: location.code,
  name: location.name,
  primaryContact: location.primaryContact ?? '',
  openedAt: location.openedAt ?? '',
  address: location.address ?? '',
  closedAt: location.closedAt ?? '',
});

const toLocationPayload = (
  input: CreateInput<InventoryLocation>
): Schemas['CreateLocationDto'] => ({
  code: input.code.trim(),
  name: input.name.trim(),
  primaryContact: input.primaryContact.trim(),
  address: input.address.trim(),
  openedAt: input.openedAt || null,
});

export const httpLocations: NolemontApi['locations'] = {
  async list() {
    const rows = await request<Schemas['LocationResponseDto'][]>({
      url: '/locations',
    });
    return rows.map(toInventoryLocation);
  },
  async create(input) {
    return toInventoryLocation(
      await request({
        method: 'post',
        url: '/locations',
        data: toLocationPayload(input),
      })
    );
  },
  async update(id, input) {
    return toInventoryLocation(
      await request({
        method: 'patch',
        url: `/locations/${id}`,
        data: toLocationPayload(input),
      })
    );
  },
  async close(id) {
    return toInventoryLocation(
      await request({ method: 'post', url: `/locations/${id}/close` })
    );
  },
  async reopen(id) {
    return toInventoryLocation(
      await request({ method: 'post', url: `/locations/${id}/reopen` })
    );
  },
  remove: id => removeRequest(`/locations/${id}`),
};

const toUser = (user: Schemas['UserResponseDto']): NolemontUser => {
  // Accounts without a separate first and last name (e.g. Super Admin).
  const [firstName = '', ...rest] = user.name.split(' ');
  return {
    id: user.id,
    firstName: user.firstName ?? firstName,
    lastName: user.lastName ?? rest.join(' '),
    email: user.email,
    roleId: user.roleId,
    roleName: getRoleLabel(user.roleName ?? ''),
    status: user.status,
    password: '',
  };
};

const toUserPayload = (input: CreateInput<NolemontUser>) => ({
  name: `${input.firstName} ${input.lastName}`.trim(),
  firstName: input.firstName,
  lastName: input.lastName,
  email: input.email,
  roleId: input.roleId,
  status: input.status,
  ...(input.password ? { password: input.password } : {}),
});

export const httpUsers: CrudResource<NolemontUser> = {
  async list() {
    const rows = await request<Schemas['UserResponseDto'][]>({ url: '/users' });
    return rows.map(toUser);
  },
  async create(input) {
    return toUser(
      await request({
        method: 'post',
        url: '/users',
        data: toUserPayload(input),
      })
    );
  },
  async update(id, input) {
    return toUser(
      await request({
        method: 'patch',
        url: `/users/${id}`,
        data: toUserPayload(input),
      })
    );
  },
  remove: id => removeRequest(`/users/${id}`),
};

export const listRoles = async () => {
  const roles = await request<NolemontRole[]>({ url: '/roles' });
  return roles.map(role => ({ ...role, name: getRoleLabel(role.name) }));
};
