'use client';

import React from 'react';
import { TableCell, TableHead, TableRow } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ProductResponseDto } from '@/core/api-types';

interface HeadCell {
  id: keyof ProductResponseDto | 'actorName';
  label: string;
  numeric: boolean;
  disablePadding: boolean;
  align?: 'left' | 'center' | 'right';
}

export default function ProductsTableHead() {
  const { t } = useTranslation();

  const headCells: readonly HeadCell[] = [
    {
      id: 'name',
      numeric: false,
      disablePadding: true,
      label: t('general.name'),
    },
    {
      id: 'actorName',
      numeric: false,
      disablePadding: true,
      label: t('users.actor'),
    },
    {
      id: 'sku',
      numeric: false,
      disablePadding: true,
      label: 'SKU',
    },
    {
      id: 'serialNumber',
      numeric: false,
      disablePadding: true,
      label: 'Serial number',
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
