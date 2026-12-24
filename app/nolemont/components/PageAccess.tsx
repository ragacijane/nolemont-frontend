'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Alert, AlertTitle, Box, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';
import { usePermissions } from '@/components/auth/usePermissions';
import { getRoutePermission } from '@/app/nolemont/utils/access';

/** Shows a page only to users who may open it, also when they type the URL. */
export default function PageAccess({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const pathname = usePathname() || '';
  const { currentUser, isSessionLoading } = useCurrentUser();
  const { can } = usePermissions();
  const permission = getRoutePermission(pathname);

  // Without this, buttons would appear one moment after the page.
  if (!currentUser && isSessionLoading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  if (currentUser && permission && !can(permission))
    return (
      <Alert severity="warning">
        <AlertTitle>{t('auth.forbidden_title')}</AlertTitle>
        {t('auth.forbidden_text')}
      </Alert>
    );
  return <>{children}</>;
}
