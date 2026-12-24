import { MeResponseDto, RoleResponseDto } from '@/core/api-types';

/**
 * Warehouse permissions of the backend.
 * TODO: remove once the stale OpenAPI types are regenerated from the backend.
 */
type WarehousePermission =
  `PERM_${'ARTICLE' | 'LOCATION' | 'TRANSFER' | 'CATALOG' | 'USER'}_${'ALL' | 'CREATE' | 'READ' | 'UPDATE' | 'DELETE'}`;

export type Permission =
  | NonNullable<RoleResponseDto['permissions']>[number]
  | WarehousePermission;

export const getUserPermissions = (
  user?: MeResponseDto | null
): Permission[] => {
  const permissions = user?.role?.permissions ?? [];

  return permissions
    .filter(Boolean)
    .map(permission => permission as Permission);
};

export const getUserRoleName = (user?: MeResponseDto | null): string => {
  const roleName = user?.role?.name ?? '';

  return roleName.toUpperCase();
};

export const hasPermission = (
  user: MeResponseDto | null | undefined,
  permission: Permission
) => {
  const permissions = getUserPermissions(user);

  return (
    permissions.includes('PERM_ALL') ||
    permissions.includes(permission) ||
    // For example, PERM_ARTICLE_ALL covers PERM_ARTICLE_CREATE.
    permissions.includes(
      permission.replace(/^(PERM_[A-Z]+)_.+$/, '$1_ALL') as Permission
    )
  );
};

export const hasAnyPermission = (
  user: MeResponseDto | null | undefined,
  permissions: readonly Permission[] = []
) => {
  if (permissions.length === 0) {
    return true;
  }

  return permissions.some(permission => hasPermission(user, permission));
};

export const hasAllPermissions = (
  user: MeResponseDto | null | undefined,
  permissions: readonly Permission[] = []
) => permissions.every(permission => hasPermission(user, permission));
