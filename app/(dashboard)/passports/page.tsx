'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import PassportsTable from '@/components/Tables/PassportsTable';
import RequireAccess from '@/components/auth/RequireAccess';

export default function Passports() {
  const { t } = useTranslation();

  return (
    <RequireAccess capability="canViewPassports">
      <div className="w-full">
        <BreadcrumbComponent
          data={{
            name: t('passports.passports'),
            breadcrumbs: [{ name: t('general.administration'), link: '#' }],
          }}
        />

        <PassportsTable />
      </div>
    </RequireAccess>
  );
}
