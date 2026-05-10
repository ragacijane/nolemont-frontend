'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import ActorsTable from '@/components/Tables/ActorsTable';
import RequireAccess from '@/components/auth/RequireAccess';

export default function Actors() {
  const { t } = useTranslation();

  return (
    <RequireAccess capability="canViewActors">
      <div className="w-full">
        <BreadcrumbComponent
          data={{
            name: t('actors.actors'),
            breadcrumbs: [{ name: t('general.administration'), link: '#' }],
          }}
        />

        <ActorsTable />
      </div>
    </RequireAccess>
  );
}
