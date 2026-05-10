'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Chip,
  Popover,
  Skeleton,
  TableCell,
  TableRow,
} from '@mui/material';
import { RoleResponseDto } from '@/core/api-types';

type RolePermission = NonNullable<RoleResponseDto['permissions']>[number];

interface PermissionBadgesProps {
  permissions?: RolePermission[];
}

const permissionChipStyles = {
  borderRadius: '999px',
  fontWeight: 600,
  backgroundColor: '#E0F2FE',
  color: '#075985',
  justifyContent: 'flex-start',
  width: 'max-content',
};

function PermissionBadges({ permissions = [] }: PermissionBadgesProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const handleCheckClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  return (
    <>
      <Box
        sx={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'flex-end',
          minHeight: 28,
          width: '100%',
        }}
      >
        <Button
          variant="outlined"
          size="small"
          onClick={handleCheckClick}
          sx={{
            borderRadius: '999px',
            fontWeight: 600,
            textTransform: 'none',
          }}
        >
          Check Permissions
        </Button>
      </Box>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxHeight: 360,
            minWidth: 'max-content',
            overflowY: 'auto',
            p: 2,
            width: 'max-content',
          }}
        >
          {permissions.length > 0 ? (
            permissions.map(permission => (
              <Chip
                key={permission}
                label={permission}
                size="small"
                sx={permissionChipStyles}
              />
            ))
          ) : (
            <span>{'No permissions'}</span>
          )}
        </Box>
      </Popover>
    </>
  );
}

interface Props {
  role?: RoleResponseDto;
  isEmptyRow?: boolean;
  noData?: boolean;
  rowIndex?: number;
  isLoadingRow?: boolean;
}

const RolesTableRow: React.FC<Props> = ({
  role,
  isEmptyRow = false,
  noData = false,
  rowIndex = 0,
  isLoadingRow = false,
}) => {
  const { t } = useTranslation();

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
          <Skeleton variant="text" animation="wave" width="80%" />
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
          {t('roles.no_roles')}
        </TableCell>
        <TableCell component="td" scope="row"></TableCell>
      </TableRow>
    );
  }

  if (!role) {
    return null;
  }

  return (
    <TableRow
      className="max-md:[&>td]:py-0"
      tabIndex={-1}
      sx={{
        backgroundColor: rowBackgroundColor,
        borderBottom: '1px solid #E5E7EB',
        height: { xs: '48px', md: '64px' },
      }}
    >
      <TableCell component="td" scope="row" padding="none">
        {role.name ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none" align="right">
        <PermissionBadges permissions={role.permissions} />
      </TableCell>
    </TableRow>
  );
};

export default RolesTableRow;
