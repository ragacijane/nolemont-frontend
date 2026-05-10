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
import PassportForm from '@/components/Forms/PassportForm';
import { getPassport } from '@/core/api/passportsApi';
import { PassportResponseDto } from '@/core/models/passportModel';
import RequireAccess from '@/components/auth/RequireAccess';
import { useCapabilities } from '@/components/auth/useCapabilities';

export default function PassportUpdate({ params }: { params: { id: string } }) {
  const { t } = useTranslation();
  const router = useRouter();
  const capabilities = useCapabilities();
  const [passport, setPassport] = useState<PassportResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchData = useCallback(async () => {
    try {
      const passportData = await getPassport(params.id);

      if (passportData) {
        setPassport(passportData);
      }
    } catch (error) {
      console.error('Error fetching passport data:', error);
      Bugsnag.notify(error as NotifiableError);
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!isLoading && passport && !capabilities.canUpdatePassport(passport)) {
      router.replace('/403');
    }
  }, [capabilities, isLoading, passport, router]);

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    }

    if (passport) {
      return (
        <div className="w-full">
          <PassportForm passport={passport} />
        </div>
      );
    }

    return (
      <Typography className="font-semibold">
        {t('passports.no_passport')}
      </Typography>
    );
  };

  return (
    <RequireAccess capability="canViewPassports">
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
            name: passport?.passportId ?? '',
            breadcrumbs: [
              { name: t('general.administration'), link: '#' },
              {
                name: t('passports.passport'),
                link: '/passports',
              },
            ],
          }}
        />

        {renderContent()}
      </div>
    </RequireAccess>
  );
}
