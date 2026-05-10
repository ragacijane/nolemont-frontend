import { Permission } from '@/core/auth/permissions';

export type AccessRule = readonly Permission[];

export const routeAccessRules = {
  '/actors': ['PERM_ACTOR_READ'],
  '/actors/create': ['PERM_ACTOR_UPDATE'],
  '/products': ['PERM_PRODUCT_READ'],
  '/products/create': ['PERM_PRODUCT_CREATE'],
  '/passports': ['PERM_PASSPORT_READ'],
  '/passports/create': ['PERM_PASSPORT_CREATE'],
  '/roles': ['PERM_USER_READ'],
  '/users': ['PERM_USER_READ'],
  '/users/create': ['PERM_USER_CREATE'],
} satisfies Record<string, AccessRule>;

export const actionAccessRules = {
  actorCreate: ['PERM_ACTOR_UPDATE'],
  actorDelete: ['PERM_ACTOR_UPDATE'],
  actorUpdate: ['PERM_ACTOR_UPDATE'],
  actorVerify: ['PERM_ACTOR_UPDATE'],
  passportCreate: ['PERM_PASSPORT_CREATE'],
  passportDelete: ['PERM_ALL'],
  passportUpdate: ['PERM_PASSPORT_PUBLISH'],
  productCreate: ['PERM_PRODUCT_CREATE'],
  productDelete: ['PERM_ALL'],
  productUpdate: ['PERM_ALL'],
  roleCreate: ['PERM_USER_ASSIGN_ROLE'],
  roleDelete: ['PERM_USER_ASSIGN_ROLE'],
  roleUpdate: ['PERM_USER_ASSIGN_ROLE'],
  userAssignRole: ['PERM_USER_ASSIGN_ROLE'],
  userCreate: ['PERM_USER_CREATE'],
  userDelete: ['PERM_USER_DISABLE'],
  userUpdate: ['PERM_USER_UPDATE'],
  userVerify: ['PERM_USER_UPDATE'],
} satisfies Record<string, AccessRule>;

export const navigationAccessRules = {
  actors: routeAccessRules['/actors'],
  dashboard: [],
  passports: routeAccessRules['/passports'],
  products: routeAccessRules['/products'],
  roles: routeAccessRules['/roles'],
  users: routeAccessRules['/users'],
} satisfies Record<string, AccessRule>;
