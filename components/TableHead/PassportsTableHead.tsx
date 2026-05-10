'use client';

import React from 'react';
import { TableCell, TableHead, TableRow } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PassportResponseDto } from '@/core/models/passportModel';

interface HeadCell {
  id: keyof PassportResponseDto | 'productName' | 'actorName';
  label: string;
  numeric: boolean;
  disablePadding: boolean;
  align?: 'left' | 'center' | 'right';
}

export default function PassportsTableHead() {
  const { t } = useTranslation();

  const headCells: readonly HeadCell[] = [
    {
      id: 'passportId',
      numeric: false,
      disablePadding: true,
      label: t('passports.passport_id'),
    },
    {
      id: 'productName',
      numeric: false,
      disablePadding: true,
      label: t('products.product'),
    },
    {
      id: 'actorName',
      numeric: false,
      disablePadding: true,
      label: t('users.actor'),
    },
    {
      id: 'status',
      numeric: false,
      disablePadding: true,
      label: t('general.status'),
    },
    {
      id: 'validFrom',
      numeric: false,
      disablePadding: true,
      label: t('passports.valid_from'),
    },
    {
      id: 'validTo',
      numeric: false,
      disablePadding: true,
      label: t('passports.valid_to'),
    },
  ];

  return (
    <TableHead>
      <TableRow>
        {headCells.map(headCell => (
          <TableCell
            key={headCell.id}
            align={headCell.align ?? (headCell.numeric ? 'right' : 'left')}
            padding={headCell.disablePadding ? 'none' : 'normal'}
          >
            {headCell.label}
          </TableCell>
        ))}
        <TableCell></TableCell>
      </TableRow>
    </TableHead>
  );
}
