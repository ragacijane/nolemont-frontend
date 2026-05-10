'use client';
import Image from 'next/image';
import React from 'react';
import { Typography, Button } from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import { useRouter } from 'next/navigation';

export default function Forbidden() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="flex justify-center">
          <Image
            src="/images/403.jpg"
            alt="Forbidden"
            width={500}
            height={500}
          />
        </div>
        <Typography variant="h4" sx={{ marginBottom: '1.6rem' }}>
          Unauthorized
        </Typography>
        <Typography sx={{ marginBottom: '1.6rem', color: '#6B7280' }}>
          You do not have permission to access this page.
        </Typography>
        <Button
          variant="contained"
          startIcon={<DashboardOutlinedIcon />}
          onClick={() => router.push('/')}
        >
          Back to dashboard
        </Button>
      </div>
    </div>
  );
}
