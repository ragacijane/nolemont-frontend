'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import ProductsTable from '@/components/Tables/ProductsTable';
import RequireAccess from '@/components/auth/RequireAccess';

export default function Products() {
  const { t } = useTranslation();

  return (
    <RequireAccess capability="canViewProducts">
      <div className="w-full">
        <BreadcrumbComponent
          data={{
            name: t('products.products'),
            breadcrumbs: [{ name: t('general.administration'), link: '#' }],
          }}
        />

        <ProductsTable />
      </div>
    </RequireAccess>
  );
}
