'use client';
import Image from 'next/image';
import React from 'react';
import { Typography, Button } from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

export default function Forbidden() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="flex justify-center">
          <Image
            src="/images/403.jpg"
            alt={t('auth.forbidden_title')}
            width={500}
            height={500}
          />
        </div>
        <Typography variant="h4" sx={{ marginBottom: '1.6rem' }}>
          {t('auth.forbidden_title')}
        </Typography>
        <Typography sx={{ marginBottom: '1.6rem', color: '#6B7280' }}>
          {t('auth.forbidden_text')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<DashboardOutlinedIcon />}
          onClick={() => router.push('/')}
        >
          {t('auth.back_to_dashboard')}
        </Button>
      </div>
    </div>
  );
}
