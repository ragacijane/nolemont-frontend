'use client';

import { useMemo } from 'react';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';
import {
  getUserPermissions,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  Permission,
} from '@/core/auth/permissions';

export function usePermissions() {
  const { currentUser, isAuthReady } = useCurrentUser();

  return useMemo(
    () => ({
      can: (permission: Permission) => hasPermission(currentUser, permission),
      canAll: (permissions: readonly Permission[] = []) =>
        hasAllPermissions(currentUser, permissions),
      canAny: (permissions: readonly Permission[] = []) =>
        hasAnyPermission(currentUser, permissions),
      isAuthReady,
      permissions: getUserPermissions(currentUser),
    }),
    [currentUser, isAuthReady]
  );
}
