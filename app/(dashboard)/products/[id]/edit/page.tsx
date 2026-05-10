'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Button, Typography } from '@mui/material';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { NotifiableError } from '@bugsnag/js';
import Bugsnag from '../../../../../bugsnag';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import Loader from '@/components/common/Loader';
import ProductForm from '@/components/Forms/ProductForm';
import { getProduct } from '@/core/api/productsApi';
import { ProductResponseDto } from '@/core/api-types';
import RequireAccess from '@/components/auth/RequireAccess';

export default function ProductUpdate({ params }: { params: { id: string } }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [product, setProduct] = useState<ProductResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchData = useCallback(async () => {
    try {
      const productData = await getProduct(params.id);

      if (productData) {
        setProduct(productData);
        setIsLoading(false);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching product data:', error);
      Bugsnag.notify(error as NotifiableError);
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    } else if (product) {
      return (
        <div className="w-full">
          <ProductForm product={product} />
        </div>
      );
    } else {
      return (
        <Typography className="font-semibold">
          {t('products.no_product')}
        </Typography>
      );
    }
  };

  return (
    <RequireAccess capability="canUpdateProduct">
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
            name: product?.name ?? '',
            breadcrumbs: [
              { name: t('general.administration'), link: '#' },
              {
                name: t('products.product'),
                link: '/products',
              },
            ],
          }}
        />

        {renderContent()}
      </div>
    </RequireAccess>
  );
}
