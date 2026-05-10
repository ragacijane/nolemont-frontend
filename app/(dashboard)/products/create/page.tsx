'use client';

import React from 'react';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import ProductForm from '@/components/Forms/ProductForm';
import RequireAccess from '@/components/auth/RequireAccess';

export default function CreateProduct() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <RequireAccess capability="canCreateProduct">
      <div className="w-full">
        <div className="flex mb-4">
          <Button
            onClick={() => router.back()}
            startIcon={<KeyboardArrowLeftIcon />}
            sx={{ color: '#000' }}
          >
            {t('general.back')}
          </Button>
        </div>

        <BreadcrumbComponent
          data={{
            name: t('products.new_product'),
            breadcrumbs: [
              { name: t('general.administration'), link: '#' },
              { name: t('products.product'), link: '/products' },
            ],
          }}
        />

        <div className="w-full">
          <ProductForm />
        </div>
      </div>
    </RequireAccess>
  );
}
