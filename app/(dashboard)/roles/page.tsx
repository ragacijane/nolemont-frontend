'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import RolesTable from '@/components/Tables/RolesTable';
import RequireAccess from '@/components/auth/RequireAccess';

export default function Roles() {
  const { t } = useTranslation();

  return (
    <RequireAccess capability="canViewRoles">
      <div className="w-full">
        <BreadcrumbComponent
          data={{
            name: t('roles.roles'),
            breadcrumbs: [{ name: t('general.administration'), link: '#' }],
          }}
        />

        <RolesTable />
      </div>
    </RequireAccess>
  );
}
