'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Loader from '@/components/common/Loader';
import { useCapabilities } from '@/components/auth/useCapabilities';
import { usePermissions } from '@/components/auth/usePermissions';
import { Permission } from '@/core/auth/permissions';

type StaticCapability =
  | 'canCreatePassport'
  | 'canCreateProduct'
  | 'canCreateUser'
  | 'canCreateActor'
  | 'canDeleteProduct'
  | 'canFilterByActor'
  | 'canUpdateActor'
  | 'canUpdateProduct'
  | 'canViewActors'
  | 'canViewPassports'
  | 'canViewProducts'
  | 'canViewRoles'
  | 'canViewUsers';

interface RequireAccessProps {
  children: ReactNode;
  capability?: StaticCapability;
  permissions?: readonly Permission[];
  requireAll?: boolean;
}

export default function RequireAccess({
  children,
  capability,
  permissions = [],
  requireAll = false,
}: RequireAccessProps) {
  const router = useRouter();
  const { canAll, canAny, isAuthReady } = usePermissions();
  const capabilities = useCapabilities();
  const isPermissionAllowed = requireAll
    ? canAll(permissions)
    : canAny(permissions);
  const isCapabilityAllowed = capability
    ? Boolean(capabilities[capability])
    : true;
  const isAllowed = isPermissionAllowed && isCapabilityAllowed;

  useEffect(() => {
    if (isAuthReady && !isAllowed) {
      router.replace('/403');
    }
  }, [isAllowed, isAuthReady, router]);

  if (!isAuthReady || !isAllowed) {
    return <Loader />;
  }

  return <>{children}</>;
}
