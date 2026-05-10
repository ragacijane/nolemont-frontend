'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Chip, IconButton, Skeleton, TableCell, TableRow } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { UserResponseDto } from '@/core/api-types';
import { useCapabilities } from '@/components/auth/useCapabilities';

interface Props {
  user?: UserResponseDto;
  actorName?: string;
  roleName?: string;
  isEmptyRow?: boolean;
  noData?: boolean;
  rowIndex?: number;
  isSelected?: boolean;
  onCheckboxClick?: (event: React.MouseEvent<unknown>, userId: string) => void;
  isLoadingRow?: boolean;
}

const formatEnumLabel = (value?: string | null) => {
  if (!value) {
    return '';
  }

  return value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getStatusChipStyles = (status?: UserResponseDto['status']) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: '#DCFCE7',
        color: '#166534',
      };
    case 'PENDING':
      return {
        backgroundColor: '#FEF3C7',
        color: '#92400E',
      };
    case 'DEACTIVATED':
      return {
        backgroundColor: '#FEE2E2',
        color: '#991B1B',
      };
    default:
      return {
        backgroundColor: '#E5E7EB',
        color: '#374151',
      };
  }
};

const UsersTableRow: React.FC<Props> = ({
  user,
  actorName = '',
  roleName = '',
  isEmptyRow = false,
  noData = false,
  rowIndex = 0,
  isSelected = false,
  onCheckboxClick,
  isLoadingRow = false,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { canUpdateUser } = useCapabilities();
  const userWithRoleName =
    user && !user.role && roleName
      ? {
          ...user,
          role: {
            id: user.roleId,
            name: roleName,
          },
        }
      : user;
  const canEditUser = canUpdateUser(userWithRoleName);

  const rowBackgroundColor = rowIndex % 2 === 1 ? 'white' : '#F9FAFB';

  if (isLoadingRow) {
    return (
      <TableRow
        className="max-md:[&>td]:py-0"
        sx={{
          backgroundColor: rowBackgroundColor,
          borderBottom: '1px solid #E5E7EB',
          height: { xs: '48px', md: '64px' },
        }}
      >
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="text" animation="wave" width="70%" />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="text" animation="wave" width="75%" />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="text" animation="wave" width="65%" />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="text" animation="wave" width="60%" />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="rounded" animation="wave" width={96} height={24} />
        </TableCell>
        <TableCell align="right">
          <Skeleton
            variant="circular"
            animation="wave"
            width={32}
            height={32}
            sx={{ marginLeft: 'auto' }}
          />
        </TableCell>
      </TableRow>
    );
  }

  if (isEmptyRow) {
    return (
      <TableRow
        className="max-md:[&>td]:py-0"
        sx={{
          backgroundColor: rowBackgroundColor,
          borderBottom: '1px solid #E5E7EB',
          height: { xs: '48px', md: '64px' },
        }}
      >
        <TableCell component="td" scope="row">
          &nbsp;
        </TableCell>
        <TableCell component="td" scope="row">
          &nbsp;
        </TableCell>
        <TableCell component="td" scope="row">
          &nbsp;
        </TableCell>
        <TableCell component="td" scope="row">
          &nbsp;
        </TableCell>
        <TableCell component="td" scope="row">
          &nbsp;
        </TableCell>
        <TableCell align="right">&nbsp;</TableCell>
      </TableRow>
    );
  }

  if (noData) {
    return (
      <TableRow
        className="max-md:[&>td]:py-0"
        sx={{
          backgroundColor: rowBackgroundColor,
          borderBottom: '1px solid #E5E7EB',
          height: { xs: '48px', md: '64px' },
        }}
      >
        <TableCell component="td" scope="row">
          {t('users.no_users')}
        </TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell align="right"></TableCell>
      </TableRow>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <TableRow
      hover
      className="max-md:[&>td]:py-0"
      onClick={event => {
        if (!canEditUser) return;
        event.stopPropagation();
        router.push(`/users/${user.id}/edit`);
      }}
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={-1}
      selected={isSelected}
      sx={{
        cursor: canEditUser ? 'pointer' : 'default',
        backgroundColor: rowBackgroundColor,
        borderBottom: '1px solid #E5E7EB',
        height: { xs: '48px', md: '64px' },
      }}
    >
      <TableCell component="td" scope="row" padding="none">
        {user.firstName ?? ''} {user.lastName ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {user.email ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {actorName}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {roleName}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        <Chip
          label={formatEnumLabel(user.status)}
          size="small"
          sx={{
            ...getStatusChipStyles(user.status),
            fontWeight: 600,
            borderRadius: '999px',
          }}
        />
      </TableCell>
      <TableCell align="right">
        {canEditUser && (
          <IconButton
            onClick={event => {
              event.stopPropagation();
              router.push(`/users/${user.id}/edit`);
            }}
          >
            <EditOutlinedIcon />
          </IconButton>
        )}
      </TableCell>
    </TableRow>
  );
};

export default UsersTableRow;
