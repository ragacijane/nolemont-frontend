import { MeResponseDto, RoleResponseDto } from '@/core/api-types';

export type Permission = NonNullable<RoleResponseDto['permissions']>[number];

export const getUserPermissions = (user?: MeResponseDto | null): Permission[] => {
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

  return permissions.includes('PERM_ALL') || permissions.includes(permission);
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
