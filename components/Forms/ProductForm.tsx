'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { FormProvider, useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import { Button, Typography } from '@mui/material';
import ControllerTextField from '@/components/FormFields/ControllerTextField';
import toast from 'react-hot-toast';
import Bugsnag from '../../bugsnag';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';
import ConfirmationDialog from '@/components/Dialog/ConfirmationDialog';
import Can from '@/components/auth/Can';
import {
  CreateProductRequestDto,
  ProductResponseDto,
  UpdateProductRequestDto,
} from '@/core/api-types';
import {
  createNewProduct,
  deleteProduct,
  updateProduct,
} from '@/core/api/productsApi';

interface ProductFormProps {
  product?: ProductResponseDto | null;
}

type ProductFormValues = CreateProductRequestDto;

const ProductForm = ({ product }: ProductFormProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname() || '';
  const isCreateMode = pathname.includes('/create');
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const methods = useForm<ProductFormValues>({
    mode: 'onChange',
    defaultValues: {
      name: product?.name ?? '',
      productCode: product?.productCode ?? '',
      gtin: product?.gtin ?? '',
      sku: product?.sku ?? '',
      serialNumber: product?.serialNumber ?? '',
      lotNumber: product?.lotNumber ?? '',
      description: product?.description ?? '',
    },
  });

  const { control, getValues, reset } = methods;

  useEffect(() => {
    reset({
      name: product?.name ?? '',
      productCode: product?.productCode ?? '',
      gtin: product?.gtin ?? '',
      sku: product?.sku ?? '',
      serialNumber: product?.serialNumber ?? '',
      lotNumber: product?.lotNumber ?? '',
      description: product?.description ?? '',
    });
  }, [product, reset]);

  const handleCreateNewProduct = async () => {
    const values = getValues();
    const payload: CreateProductRequestDto = {
      name: values.name,
      productCode: values.productCode || undefined,
      gtin: values.gtin || undefined,
      sku: values.sku || undefined,
      serialNumber: values.serialNumber || undefined,
      lotNumber: values.lotNumber || undefined,
      description: values.description || undefined,
    };

    try {
      const newProduct = await createNewProduct(payload);

      if (newProduct) {
        router.push('/products');
        toast.success(t('products.product_create_success'));
        return;
      }

      toast.error(t('products.product_create_failed'));
      Bugsnag.notify('Failed to create new product');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error(t('products.product_exists'));
        Bugsnag.notify('Product already exists.');
      } else if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  const handleUpdateProduct = async () => {
    if (!product?.id) {
      return;
    }

    const values = getValues();
    const payload: UpdateProductRequestDto = {
      name: values.name,
      productCode: values.productCode || undefined,
      gtin: values.gtin || undefined,
      sku: values.sku || undefined,
      serialNumber: values.serialNumber || undefined,
      lotNumber: values.lotNumber || undefined,
      description: values.description || undefined,
    };

    try {
      const updatedProduct = await updateProduct(product.id, payload);

      if (updatedProduct) {
        router.refresh();
        toast.success(t('products.product_update_success'));
        return;
      }

      toast.error(t('products.product_update_failed'));
      Bugsnag.notify('Failed to update product');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  const handleDeleteProduct = async () => {
    if (!product?.id) {
      return;
    }

    try {
      await deleteProduct(product.id);
      setOpenDeleteDialog(false);
      toast.success(t('products.product_delete_success'));
      router.push('/products');
    } catch (error) {
      const errorObj = error as Error;

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
      } else {
        toast.error(t('products.product_delete_failed'));
      }

      Bugsnag.notify(errorObj);
    }
  };

  return (
    <div className="w-1/2">
      <FormProvider {...methods}>
        <div className="w-full flex mt-8">
          <div className="pr-8 w-2/6">
            <Typography style={{ fontWeight: 'bold' }}>
              {t('general.basic_info')}
            </Typography>
          </div>

          <div className="w-4/6">
            <div className="mb-4">
              <Typography>{t('general.name')}</Typography>
              <ControllerTextField
                name="name"
                control={control}
                defaultValue={product?.name ?? ''}
              />
            </div>

            {!isCreateMode && product?.actor?.name && (
              <div className="mb-4">
                <Typography>{t('users.actor')}</Typography>
                <ControllerTextField
                  name="productActorName"
                  control={control}
                  defaultValue={product.actor.name}
                  readOnly
                />
              </div>
            )}

            <div className="mb-4">
              <Typography>{t('products.product_code')}</Typography>
              <ControllerTextField
                name="productCode"
                control={control}
                defaultValue={product?.productCode ?? ''}
              />
            </div>

            <div className="mb-4">
              <Typography>{t('products.gtin')}</Typography>
              <ControllerTextField
                name="gtin"
                control={control}
                defaultValue={product?.gtin ?? ''}
              />
            </div>

            <div className="mb-4">
              <Typography>{t('products.sku')}</Typography>
              <ControllerTextField
                name="sku"
                control={control}
                defaultValue={product?.sku ?? ''}
              />
            </div>

            <div className="mb-4">
              <Typography>{t('products.serial_number')}</Typography>
              <ControllerTextField
                name="serialNumber"
                control={control}
                defaultValue={product?.serialNumber ?? ''}
              />
            </div>

            <div className="mb-4">
              <Typography>{t('products.lot_number')}</Typography>
              <ControllerTextField
                name="lotNumber"
                control={control}
                defaultValue={product?.lotNumber ?? ''}
              />
            </div>
          </div>
        </div>

        <div className="w-full flex mt-16">
          <div className="pr-8 w-2/6">
            <Typography style={{ fontWeight: 'bold' }}>
              {t('general.additional_info')}
            </Typography>
          </div>

          <div className="w-4/6">
            <div className="mb-4">
              <Typography>{t('products.description')}</Typography>
              <ControllerTextField
                name="description"
                control={control}
                defaultValue={product?.description ?? ''}
                textFieldProps={{ multiline: true, rows: 4 }}
              />
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t-2 border-gray-300 flex justify-between">
          <div>
            {!isCreateMode && (
              <Can capability="canDeleteProduct">
                <Button
                  color="error"
                  onClick={() => setOpenDeleteDialog(true)}
                  sx={{ fontWeight: 600 }}
                >
                  {t('products.delete_product')}
                </Button>
              </Can>
            )}
          </div>
          <Can
            capability={isCreateMode ? 'canCreateProduct' : 'canUpdateProduct'}
          >
            <Button
              variant="contained"
              onClick={() => {
                if (isCreateMode) {
                  handleCreateNewProduct();
                } else {
                  handleUpdateProduct();
                }
              }}
            >
              {t('general.save')}
            </Button>
          </Can>
        </div>

        <ConfirmationDialog
          open={openDeleteDialog}
          title="Are you sure?"
          description={t('products.delete_product_content')}
          confirmLabel={t('general.submit')}
          cancelLabel={t('general.cancel')}
          confirmColor="error"
          onClose={() => setOpenDeleteDialog(false)}
          onConfirm={handleDeleteProduct}
        />
      </FormProvider>
    </div>
  );
};

export default ProductForm;
