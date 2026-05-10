'use client';

import React from 'react';
import { TableCell, TableHead, TableRow } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ActorResponseDto } from '@/core/api-types';

interface HeadCell {
  id: keyof ActorResponseDto;
  label: string;
  numeric: boolean;
  disablePadding: boolean;
  align?: 'left' | 'center' | 'right';
}

interface ActorsTableHeadProps {}

export default function ActorsTableHead({}: ActorsTableHeadProps) {
  const { t } = useTranslation();

  const headCells: readonly HeadCell[] = [
    {
      id: 'name',
      numeric: false,
      disablePadding: true,
      label: t('general.name'),
    },
    {
      id: 'type',
      numeric: false,
      disablePadding: true,
      label: 'Type',
    },
    {
      id: 'status',
      numeric: false,
      disablePadding: true,
      label: 'Status',
    },
    {
      id: 'email',
      numeric: false,
      disablePadding: true,
      label: t('profile.email'),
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
