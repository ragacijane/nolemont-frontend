import { Permission } from '@/core/auth/permissions';

/** The first matching rule applies. Mirrors the permissions of the backend. */
const ROUTE_PERMISSIONS: [RegExp, Permission][] = [
  [/^\/tools\/new\/?$/, 'PERM_ARTICLE_CREATE'],
  [/^\/tools\/[^/]+\/edit\/?$/, 'PERM_ARTICLE_UPDATE'],
  [/^\/tools(\/|$)/, 'PERM_ARTICLE_READ'],
  [/^\/transfers(\/|$)/, 'PERM_TRANSFER_READ'],
  [/^\/delivery-notes(\/|$)/, 'PERM_TRANSFER_READ'],
  [/^\/locations(\/|$)/, 'PERM_LOCATION_READ'],
  [/^\/categories(\/|$)/, 'PERM_CATALOG_READ'],
  [/^\/settings(\/|$)/, 'PERM_CATALOG_READ'],
  [/^\/users(\/|$)/, 'PERM_USER_READ'],
];

/** Permission needed to open a page, or null when every user may open it. */
export const getRoutePermission = (pathname: string): Permission | null =>
  ROUTE_PERMISSIONS.find(([pattern]) => pattern.test(pathname))?.[1] ?? null;
