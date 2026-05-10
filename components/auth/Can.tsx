'use client';

import { ReactNode } from 'react';
import { useCapabilities } from '@/components/auth/useCapabilities';
import { usePermissions } from '@/components/auth/usePermissions';
import { Permission } from '@/core/auth/permissions';

type StaticCapability =
  | 'canCreateActor'
  | 'canCreatePassport'
  | 'canCreateProduct'
  | 'canCreateUser'
  | 'canDeleteProduct'
  | 'canFilterByActor'
  | 'canUpdateActor'
  | 'canUpdateProduct'
  | 'canViewActors'
  | 'canViewPassports'
  | 'canViewProducts'
  | 'canViewRoles'
  | 'canViewUsers';

interface CanProps {
  allowed?: boolean;
  children: ReactNode;
  capability?: StaticCapability;
  fallback?: ReactNode;
  permissions?: readonly Permission[];
  requireAll?: boolean;
}

export default function Can({
  allowed,
  children,
  capability,
  fallback = null,
  permissions = [],
  requireAll = false,
}: CanProps) {
  const { canAll, canAny } = usePermissions();
  const capabilities = useCapabilities();
  const isPermissionAllowed = requireAll
    ? canAll(permissions)
    : canAny(permissions);
  const isCapabilityAllowed = capability
    ? Boolean(capabilities[capability])
    : true;
  const isAllowed = allowed ?? (isPermissionAllowed && isCapabilityAllowed);

  return <>{isAllowed ? children : fallback}</>;
}
