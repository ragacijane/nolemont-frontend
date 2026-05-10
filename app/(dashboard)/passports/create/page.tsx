'use client';

import React from 'react';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import PassportForm from '@/components/Forms/PassportForm';
import RequireAccess from '@/components/auth/RequireAccess';

export default function CreatePassport() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <RequireAccess capability="canCreatePassport">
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
            name: t('passports.new_passport'),
            breadcrumbs: [
              { name: t('general.administration'), link: '#' },
              { name: t('passports.passport'), link: '/passports' },
            ],
          }}
        />

        <div className="w-full">
          <PassportForm />
        </div>
      </div>
    </RequireAccess>
  );
}
