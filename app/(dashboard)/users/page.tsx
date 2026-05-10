'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import UsersTable from '@/components/Tables/UsersTable';
import RequireAccess from '@/components/auth/RequireAccess';

export default function Users() {
  const { t } = useTranslation();

  return (
    <RequireAccess capability="canViewUsers">
      <div className="w-full">
        <BreadcrumbComponent
          data={{
            name: t('users.users'),
            breadcrumbs: [{ name: t('general.administration'), link: '#' }],
          }}
        />

        <UsersTable />
      </div>
    </RequireAccess>
  );
}
