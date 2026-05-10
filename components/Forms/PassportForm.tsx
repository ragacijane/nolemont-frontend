'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { FormProvider, useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import dayjs, { Dayjs } from 'dayjs';
import { Button, IconButton, Tooltip, Typography } from '@mui/material';
import ControllerDatePicker from '@/components/FormFields/ControllerDatePicker';
import ControllerSelect from '@/components/FormFields/ControllerSelect';
import ControllerTextField from '@/components/FormFields/ControllerTextField';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import toast from 'react-hot-toast';
import Bugsnag from '../../bugsnag';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';
import ConfirmationDialog from '@/components/Dialog/ConfirmationDialog';
import Can from '@/components/auth/Can';
import { useCapabilities } from '@/components/auth/useCapabilities';
import {
  CreatePassportRequestDto,
  ProductResponseDto,
  UpdatePassportRequestDto,
} from '@/core/api-types';
import {
  createNewPassport,
  deletePassport,
  updatePassport,
} from '@/core/api/passportsApi';
import { filterProducts } from '@/core/api/productsApi';
import {
  PassportLifecycleStage,
  PassportResponseDto,
} from '@/core/models/passportModel';

interface PassportFormProps {
  passport?: PassportResponseDto | null;
  readOnly?: boolean;
}

interface PassportFormValues {
  productId: string;
  validFrom?: Dayjs | null;
  validTo?: Dayjs | null;
  qrTagValue?: string;
  rfidTagValue?: string;
  gs1DigitalLinkUrl?: string;
  creationLifecycleStage?: PassportLifecycleStage | '';
}

const PASSPORT_LIFECYCLE_STAGES: PassportLifecycleStage[] = [
  'FIBER',
  'YARN',
  'FABRIC',
  'GARMENT',
  'DISTRIBUTION',
  'SALE',
  'RESALE',
  'USE',
  'REPAIR',
  'SORTING',
  'RECYCLING',
  'END_OF_LIFE',
];

const formatEnumLabel = (value: string) =>
  value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const shortenPassportId = (value: string) =>
  value.length > 12 ? `${value.slice(0, 12)}...` : value;

const PassportForm = ({ passport, readOnly = false }: PassportFormProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname() || '';
  const isCreateMode = pathname.includes('/create');
  const capabilities = useCapabilities();
  const canCreatePassport = capabilities.canCreatePassport;
  const canUpdateCurrentPassport = capabilities.canUpdatePassport(passport);
  const canDeleteCurrentPassport = capabilities.canDeletePassport(passport);
  const showCreateOnlyFields = isCreateMode;
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [products, setProducts] = useState<ProductResponseDto[]>([]);

  const methods = useForm<PassportFormValues>({
    mode: 'onChange',
    defaultValues: {
      productId: passport?.product?.id ?? '',
      validFrom: passport?.validFrom ? dayjs(passport.validFrom) : null,
      validTo: passport?.validTo ? dayjs(passport.validTo) : null,
      qrTagValue: '',
      rfidTagValue: '',
      gs1DigitalLinkUrl: '',
      creationLifecycleStage: '',
    },
  });

  const { control, getValues, reset, setValue, watch } = methods;
  const watchedProductId = watch('productId');
  const watchedValidFrom = watch('validFrom');
  const watchedValidTo = watch('validTo');
  const today = useMemo(() => dayjs().startOf('day'), []);
  const validToMinDate = useMemo(
    () =>
      watchedValidFrom ? watchedValidFrom.startOf('day').add(1, 'day') : null,
    [watchedValidFrom]
  );

  useEffect(() => {
    reset({
      productId: passport?.product?.id ?? '',
      validFrom: passport?.validFrom ? dayjs(passport.validFrom) : null,
      validTo: passport?.validTo ? dayjs(passport.validTo) : null,
      qrTagValue: '',
      rfidTagValue: '',
      gs1DigitalLinkUrl: '',
      creationLifecycleStage: '',
    });
  }, [passport, reset]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const productsData = await filterProducts({
          skip: 0,
          take: 100,
          orderBy: { name: 'asc' },
        });

        setProducts(productsData?.data ?? []);
      } catch (error) {
        console.error('Error fetching passport form options:', error);
        Bugsnag.notify(error as Error);
      }
    };

    void loadOptions();
  }, []);

  useEffect(() => {
    if (!watchedValidFrom && watchedValidTo) {
      setValue('validTo', null, { shouldValidate: true, shouldDirty: true });
      return;
    }

    if (
      watchedValidFrom &&
      watchedValidTo &&
      !watchedValidTo.startOf('day').isAfter(watchedValidFrom.startOf('day'))
    ) {
      setValue('validTo', null, { shouldValidate: true, shouldDirty: true });
    }
  }, [setValue, watchedValidFrom, watchedValidTo]);

  const productOptions = useMemo(
    () =>
      products.map(product => ({
        label: product.name,
        value: product.id,
      })),
    [products]
  );

  const lifecycleStageOptions = useMemo(
    () =>
      PASSPORT_LIFECYCLE_STAGES.map(stage => ({
        label: formatEnumLabel(stage),
        value: stage,
      })),
    []
  );

  const selectedProductLabel = useMemo(
    () =>
      products.find(product => product.id === watchedProductId)?.name ??
      passport?.product?.name ??
      '',
    [passport?.product?.name, products, watchedProductId]
  );

  const handleCopyPassportId = async (passportId: string) => {
    try {
      await navigator.clipboard.writeText(passportId);
      toast.success(t('passports.passport_id_copied'));
    } catch (error) {
      toast.error(t('general.unexpected_error'));
    }
  };

  const validateForm = (values: PassportFormValues) => {
    if (!values.productId.trim()) {
      toast.error(t('passports.product_required'));
      return false;
    }

    if (
      values.validFrom &&
      values.validFrom.startOf('day').isBefore(dayjs().startOf('day'))
    ) {
      toast.error(t('passports.valid_from_in_past'));
      return false;
    }

    if (
      values.validFrom &&
      values.validTo &&
      !values.validFrom.startOf('day').isBefore(values.validTo.startOf('day'))
    ) {
      toast.error(t('passports.valid_from_before_valid_to'));
      return false;
    }

    return true;
  };

  const handleCreateNewPassport = async () => {
    const values = getValues();

    if (!validateForm(values)) {
      return;
    }

    const payload: CreatePassportRequestDto = {
      productId: values.productId,
      validFrom: values.validFrom?.startOf('day').toISOString(),
      validTo: values.validTo?.startOf('day').toISOString(),
      qrTagValue: values.qrTagValue || undefined,
      rfidTagValue: values.rfidTagValue || undefined,
      gs1DigitalLinkUrl: values.gs1DigitalLinkUrl || undefined,
      creationLifecycleStage: values.creationLifecycleStage || undefined,
    };

    try {
      const newPassport = await createNewPassport(payload);

      if (newPassport) {
        router.push('/passports');
        toast.success(t('passports.passport_create_success'));
        return;
      }

      toast.error(t('passports.passport_create_failed'));
      Bugsnag.notify('Failed to create new passport');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error(t('passports.passport_exists'));
        Bugsnag.notify('Passport already exists.');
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

  const handleUpdatePassport = async () => {
    if (!passport?.id) {
      return;
    }

    const values = getValues();

    if (!validateForm(values)) {
      return;
    }

    const payload: UpdatePassportRequestDto = {
      productId: values.productId,
      validFrom: values.validFrom?.startOf('day').toISOString(),
      validTo: values.validTo?.startOf('day').toISOString(),
    };

    try {
      const updatedPassport = await updatePassport(passport.id, payload);

      if (updatedPassport) {
        router.refresh();
        toast.success(t('passports.passport_update_success'));
        return;
      }

      toast.error(t('passports.passport_update_failed'));
      Bugsnag.notify('Failed to update passport');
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

  const handleDeletePassport = async () => {
    if (!passport?.id) {
      return;
    }

    try {
      await deletePassport(passport.id);
      setOpenDeleteDialog(false);
      toast.success(t('passports.passport_delete_success'));
      router.push('/passports');
    } catch (error) {
      const errorObj = error as Error;

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
      } else {
        toast.error(t('passports.passport_delete_failed'));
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
            {readOnly && (
              <div className="mb-4">
                <Typography>{t('passports.passport_id')}</Typography>
                <div className="flex min-h-10 items-center justify-between rounded-md border border-gray-300 px-3 py-2">
                  <Tooltip title={passport?.passportId ?? ''}>
                    <span>{shortenPassportId(passport?.passportId ?? '')}</span>
                  </Tooltip>
                  {passport?.passportId && (
                    <Tooltip title={t('passports.copy_passport_id')}>
                      <IconButton
                        size="small"
                        onClick={() =>
                          void handleCopyPassportId(passport.passportId)
                        }
                      >
                        <ContentCopyOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </div>
              </div>
            )}

            <div className="mb-4">
              <Typography>{t('products.product')}</Typography>
              {readOnly ? (
                <ControllerTextField
                  name="productDisplay"
                  control={control}
                  defaultValue={selectedProductLabel}
                  readOnly
                />
              ) : (
                <ControllerSelect
                  name="productId"
                  control={control}
                  options={productOptions}
                  defaultValue={passport?.product?.id ?? ''}
                />
              )}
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
              <Typography>{t('passports.valid_from')}</Typography>
              {readOnly ? (
                <ControllerTextField
                  name="validFromDisplay"
                  control={control}
                  defaultValue={
                    passport?.validFrom
                      ? dayjs(passport.validFrom).format('DD.MM.YYYY')
                      : ''
                  }
                  readOnly
                />
              ) : (
                <ControllerDatePicker
                  name="validFrom"
                  control={control}
                  defaultValue={
                    passport?.validFrom ? dayjs(passport.validFrom) : null
                  }
                  datePickerProps={{
                    format: 'DD.MM.YYYY',
                    minDate: today,
                    slotProps: {
                      textField: {
                        fullWidth: true,
                        size: 'small',
                      },
                    },
                  }}
                />
              )}
            </div>

            <div className="mb-4">
              <Typography>{t('passports.valid_to')}</Typography>
              {readOnly ? (
                <ControllerTextField
                  name="validToDisplay"
                  control={control}
                  defaultValue={
                    passport?.validTo
                      ? dayjs(passport.validTo).format('DD.MM.YYYY')
                      : ''
                  }
                  readOnly
                />
              ) : (
                <ControllerDatePicker
                  name="validTo"
                  control={control}
                  defaultValue={
                    passport?.validTo ? dayjs(passport.validTo) : null
                  }
                  datePickerProps={{
                    format: 'DD.MM.YYYY',
                    disabled: !watchedValidFrom,
                    minDate: validToMinDate ?? undefined,
                    slotProps: {
                      textField: {
                        fullWidth: true,
                        size: 'small',
                        helperText: !watchedValidFrom
                          ? t('passports.select_valid_from_first')
                          : undefined,
                      },
                    },
                  }}
                />
              )}
            </div>

            {showCreateOnlyFields && (
              <>
                <div className="mb-4">
                  <Typography>{t('passports.lifecycle_stage')}</Typography>
                  <ControllerSelect
                    name="creationLifecycleStage"
                    control={control}
                    options={[
                      { label: t('general.none'), value: '' },
                      ...lifecycleStageOptions,
                    ]}
                    defaultValue=""
                  />
                </div>

                <div className="mb-4">
                  <Typography>{t('passports.qr_tag_value')}</Typography>
                  <ControllerTextField
                    name="qrTagValue"
                    control={control}
                    defaultValue=""
                    readOnly={readOnly}
                  />
                </div>

                <div className="mb-4">
                  <Typography>{t('passports.rfid_tag_value')}</Typography>
                  <ControllerTextField
                    name="rfidTagValue"
                    control={control}
                    defaultValue=""
                    readOnly={readOnly}
                  />
                </div>

                <div className="mb-4">
                  <Typography>{t('passports.gs1_digital_link_url')}</Typography>
                  <ControllerTextField
                    name="gs1DigitalLinkUrl"
                    control={control}
                    defaultValue=""
                    readOnly={readOnly}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          {readOnly && passport?.id ? (
            <Can allowed={canUpdateCurrentPassport}>
              <Button
                variant="contained"
                onClick={() => router.push(`/passports/${passport.id}/edit`)}
              >
                {t('general.edit')}
              </Button>
            </Can>
          ) : (
            <>
              {!isCreateMode && passport?.id && (
                <Can allowed={canDeleteCurrentPassport}>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => setOpenDeleteDialog(true)}
                  >
                    {t('passports.delete_passport')}
                  </Button>
                </Can>
              )}

              <Can
                allowed={
                  isCreateMode ? canCreatePassport : canUpdateCurrentPassport
                }
              >
                <Button
                  variant="contained"
                  onClick={() => {
                    if (isCreateMode) {
                      handleCreateNewPassport();
                    } else {
                      handleUpdatePassport();
                    }
                  }}
                >
                  {isCreateMode ? t('general.create') : t('general.save')}
                </Button>
              </Can>
            </>
          )}
        </div>

        {!isCreateMode && passport?.id && !readOnly && (
          <ConfirmationDialog
            open={openDeleteDialog}
            title={t('passports.delete_passport')}
            description={t('passports.delete_passport_content')}
            onClose={() => setOpenDeleteDialog(false)}
            onConfirm={handleDeletePassport}
          />
        )}
      </FormProvider>
    </div>
  );
};

export default PassportForm;
