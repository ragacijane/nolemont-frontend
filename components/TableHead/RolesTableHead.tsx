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

interface RolesTableHeadProps {}

function RolesTableHead({}: RolesTableHeadProps) {
  const { t } = useTranslation();

  const headCells: readonly HeadCell[] = [
    {
      id: 'name',
      numeric: false,
      disablePadding: true,
      label: t('general.name'),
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
                  : headCell.align === 'right'
                    ? 'right'
                  : 'left'
            }
            padding={headCell.disablePadding ? 'none' : 'normal'}
          >
            {headCell.label}
          </TableCell>
        ))}
        <TableCell padding="none" />
      </TableRow>
    </TableHead>
  );
}

export default RolesTableHead;
