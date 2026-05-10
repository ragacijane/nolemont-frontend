'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Chip, IconButton, Skeleton, TableCell, TableRow } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { ActorResponseDto } from '@/core/api-types';
import { useCapabilities } from '@/components/auth/useCapabilities';

interface Props {
  actor?: ActorResponseDto;
  isEmptyRow?: boolean;
  noData?: boolean;
  rowIndex?: number;
  isSelected?: boolean;
  onCheckboxClick?: (event: React.MouseEvent<unknown>, actorId: string) => void;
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

const getStatusChipStyles = (status?: ActorResponseDto['status']) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: '#DCFCE7',
        color: '#166534',
      };
    case 'INACTIVE':
      return {
        backgroundColor: '#E5E7EB',
        color: '#374151',
      };
    case 'SUSPENDED':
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

const ActorsTableRow: React.FC<Props> = ({
  actor,
  isEmptyRow = false,
  noData = false,
  rowIndex = 0,
  isSelected = false,
  onCheckboxClick,
  isLoadingRow = false,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { canUpdateActor } = useCapabilities();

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
          <Skeleton variant="text" animation="wave" width="65%" />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="rounded" animation="wave" width={96} height={24} />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="text" animation="wave" width="75%" />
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
          {t('actors.no_actors')}
        </TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell align="right"></TableCell>
      </TableRow>
    );
  }

  if (!actor) {
    return null;
  }

  return (
    <TableRow
      hover
      className="max-md:[&>td]:py-0"
      onClick={event => {
        if (!canUpdateActor) return;
        event.stopPropagation();
        router.push(`/actors/${actor.id}/edit`);
      }}
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={-1}
      selected={isSelected}
      sx={{
        cursor: canUpdateActor ? 'pointer' : 'default',
        backgroundColor: rowBackgroundColor,
        borderBottom: '1px solid #E5E7EB',
        height: { xs: '48px', md: '64px' },
      }}
    >
      <TableCell component="td" scope="row" padding="none">
        {actor.name ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {formatEnumLabel(actor.type)}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        <Chip
          label={formatEnumLabel(actor.status)}
          size="small"
          sx={{
            ...getStatusChipStyles(actor.status),
            fontWeight: 600,
            borderRadius: '999px',
          }}
        />
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {actor.email ?? ''}
      </TableCell>
      <TableCell align="right">
        {canUpdateActor && (
          <IconButton
            onClick={event => {
              event.stopPropagation();
              router.push(`/actors/${actor.id}/edit`);
            }}
          >
            <EditOutlinedIcon />
          </IconButton>
        )}
      </TableCell>
    </TableRow>
  );
};

export default ActorsTableRow;
