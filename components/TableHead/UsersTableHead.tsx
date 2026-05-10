import React from 'react';
import { TableHead, TableRow, TableCell } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface HeadCell {
  id: string;
  label: string;
  numeric: boolean;
  disablePadding: boolean;
  align?: string;
}

interface UsersTableHeadProps {}

function UsersTableHead({}: UsersTableHeadProps) {
  const { t } = useTranslation();

  const headCells: readonly HeadCell[] = [
    {
      id: 'name',
      numeric: false,
      disablePadding: true,
      label: t('profile.full_name'),
    },
    {
      id: 'email',
      numeric: false,
      disablePadding: true,
      label: 'Email',
    },
    {
      id: 'actor',
      numeric: false,
      disablePadding: true,
      label: 'Actor',
    },
    {
      id: 'Role',
      numeric: false,
      disablePadding: true,
      label: t('users.role'),
    },
    {
      id: 'status',
      numeric: false,
      disablePadding: true,
      label: 'Status',
    },
  ];

  return (
    <TableHead>
      <TableRow>
        {headCells.map(headCell => (
          <TableCell
            key={headCell.id}
            align={
              headCell.numeric
                ? 'right'
                : headCell.align === 'center'
                  ? 'center'
                  : 'left'
            }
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

export default UsersTableHead;
