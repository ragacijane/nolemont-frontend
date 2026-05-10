'use client';

import { useMemo } from 'react';
import { RoleListItemResponseDto, UserResponseDto } from '@/core/api-types';
import { PassportResponseDto } from '@/core/models/passportModel';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';
import { usePermissions } from '@/components/auth/usePermissions';
import { getUserRoleName } from '@/core/auth/permissions';

type TargetUser = Pick<UserResponseDto, 'role'> | null | undefined;
type TargetPassport = Pick<PassportResponseDto, 'status'> | null | undefined;

const roleIs = (roleName: string, value: string) => roleName === value;
const roleIncludes = (roleName: string, value: string) =>
  roleName.includes(value);

const isViewer = (roleName: string) => roleIs(roleName, 'VIEWER');
const isWorker = (roleName: string) => roleIs(roleName, 'WORKER');
const isManager = (roleName: string) => roleIs(roleName, 'ACTOR_MANAGER');
const isActorAdmin = (roleName: string) => roleIs(roleName, 'ACTOR_ADMIN');
const isAdmin = (roleName: string) => roleIncludes(roleName, 'ADMIN');
const isSuperAdmin = (roleName: string) => roleIs(roleName, 'SUPER_ADMIN');
const isPlatformAdmin = (roleName: string) =>
  roleIs(roleName, 'PLATFORM_ADMIN');

const getTargetRoleName = (targetUser: TargetUser) =>
  (targetUser?.role?.name ?? '').toUpperCase();

const isProtectedUserForManager = (targetUser: TargetUser) => {
  const targetRoleName = getTargetRoleName(targetUser);

  return isManager(targetRoleName) || isAdmin(targetRoleName);
};

const isDraftPassport = (passport: TargetPassport) =>
  !passport || passport.status === 'DRAFT';

const ROLE_RANK: Record<string, number> = {
  VIEWER: 0,
  WORKER: 10,
  ACTOR_MANAGER: 20,
  ACTOR_ADMIN: 30,
  PLATFORM_ADMIN: 40,
  SUPER_ADMIN: 50,
};

const getRoleRank = (roleName?: string | null) =>
  ROLE_RANK[(roleName ?? '').toUpperCase()] ?? -1;

export function useCapabilities() {
  const { currentUser } = useCurrentUser();
  const permissions = usePermissions();

  return useMemo(() => {
    const roleName = getUserRoleName(currentUser);
    const viewer = isViewer(roleName);
    const worker = isWorker(roleName);
    const manager = isManager(roleName);
    const actorAdmin = isActorAdmin(roleName);
    const superAdmin = isSuperAdmin(roleName);
    const platformAdmin = isPlatformAdmin(roleName);
    const admin = isAdmin(roleName);

    const canViewProducts =
      viewer ||
      worker ||
      manager ||
      actorAdmin ||
      permissions.can('PERM_PRODUCT_READ');
    const canViewPassports =
      viewer ||
      worker ||
      manager ||
      actorAdmin ||
      permissions.can('PERM_PASSPORT_READ');
    const canViewActors =
      !viewer &&
      !worker &&
      !manager &&
      !actorAdmin &&
      permissions.can('PERM_ACTOR_READ');
    const canViewUsers =
      !viewer && !worker && (manager || permissions.can('PERM_USER_READ'));
    const canViewRoles =
      !viewer &&
      !worker &&
      !manager &&
      !actorAdmin &&
      permissions.can('PERM_USER_READ');

    const managerCanMutateUser = (targetUser?: TargetUser) =>
      manager && !isProtectedUserForManager(targetUser);
    const currentRoleRank = getRoleRank(roleName);
    const canAssignUserRole = (
      role?: Pick<RoleListItemResponseDto, 'name'> | null
    ) =>
      getRoleRank(role?.name) >= 0 &&
      getRoleRank(role?.name) <= currentRoleRank;

    return {
      canCreatePassport:
        worker ||
        manager ||
        actorAdmin ||
        permissions.can('PERM_PASSPORT_CREATE'),
      canCreateProduct:
        worker ||
        manager ||
        actorAdmin ||
        permissions.can('PERM_PRODUCT_CREATE'),
      canCreateUser: manager || permissions.can('PERM_USER_CREATE'),
      canCreateActor: canViewActors && permissions.can('PERM_ACTOR_UPDATE'),
      canDeletePassport: (passport?: TargetPassport) =>
        isDraftPassport(passport) &&
        (manager || superAdmin || platformAdmin || permissions.can('PERM_ALL')),
      canDeleteProduct: manager || admin || permissions.can('PERM_ALL'),
      canDeleteUser: (targetUser?: TargetUser) =>
        !manager && permissions.can('PERM_USER_DISABLE'),
      canFilterByActor: superAdmin || platformAdmin,
      canChangeUserActor: superAdmin || platformAdmin,
      canAssignUserRole,
      canUpdatePassport: (passport?: TargetPassport) =>
        isDraftPassport(passport) &&
        (worker ||
          manager ||
          actorAdmin ||
          permissions.can('PERM_PASSPORT_PUBLISH')),
      canUpdateProduct:
        worker || manager || admin || permissions.can('PERM_ALL'),
      canUpdateActor: canViewActors && permissions.can('PERM_ACTOR_UPDATE'),
      canUpdateUser: (targetUser?: TargetUser) =>
        managerCanMutateUser(targetUser) || permissions.can('PERM_USER_UPDATE'),
      canVerifyUser: (targetUser?: TargetUser) =>
        managerCanMutateUser(targetUser) || permissions.can('PERM_USER_UPDATE'),
      canViewActors,
      canViewPassports,
      canViewProducts,
      canViewRoles,
      canViewUsers,
      roleName,
    };
  }, [currentUser, permissions]);
}
