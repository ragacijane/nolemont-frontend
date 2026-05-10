'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  IconButton,
  Skeleton,
  TableCell,
  TableRow,
  Tooltip,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { PassportResponseDto } from '@/core/models/passportModel';
import { useCapabilities } from '@/components/auth/useCapabilities';

interface Props {
  passport?: PassportResponseDto;
  isEmptyRow?: boolean;
  noData?: boolean;
  rowIndex?: number;
  isLoadingRow?: boolean;
}

const PassportsTableRow: React.FC<Props> = ({
  passport,
  isEmptyRow = false,
  noData = false,
  rowIndex = 0,
  isLoadingRow = false,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { canUpdatePassport } = useCapabilities();
  const canEditPassport = canUpdatePassport(passport);
  const rowBackgroundColor = rowIndex % 2 === 1 ? 'white' : '#F9FAFB';

  const shortenPassportId = (value: string) =>
    value.length > 12 ? `${value.slice(0, 12)}...` : value;

  const handleCopyPassportId = async (
    event: React.MouseEvent,
    passportId: string
  ) => {
    event.stopPropagation();

    try {
      await navigator.clipboard.writeText(passportId);
      toast.success(t('passports.passport_id_copied'));
    } catch (error) {
      toast.error(t('general.unexpected_error'));
    }
  };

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
        {Array.from({ length: 6 }).map((_, index) => (
          <TableCell
            key={`passport-loading-${index}`}
            component="td"
            scope="row"
            padding="none"
          >
            <Skeleton
              variant="text"
              animation="wave"
              width={`${70 - index * 5}%`}
            />
          </TableCell>
        ))}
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
        {Array.from({ length: 6 }).map((_, index) => (
          <TableCell key={`passport-empty-${index}`} component="td" scope="row">
            &nbsp;
          </TableCell>
        ))}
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
          {t('passports.no_passports')}
        </TableCell>
        {Array.from({ length: 5 }).map((_, index) => (
          <TableCell
            key={`passport-no-data-${index}`}
            component="td"
            scope="row"
          ></TableCell>
        ))}
        <TableCell align="right"></TableCell>
      </TableRow>
    );
  }

  if (!passport) {
    return null;
  }

  return (
    <TableRow
      hover
      className="max-md:[&>td]:py-0"
      onClick={event => {
        event.stopPropagation();
        router.push(`/passports/${passport.id}`);
      }}
      sx={{
        cursor: 'pointer',
        backgroundColor: rowBackgroundColor,
        borderBottom: '1px solid #E5E7EB',
        height: { xs: '48px', md: '64px' },
      }}
    >
      <TableCell component="td" scope="row" padding="none">
        <div className="flex items-center gap-1">
          <Tooltip title={passport.passportId ?? ''}>
            <span>{shortenPassportId(passport.passportId ?? '')}</span>
          </Tooltip>
          {passport.passportId && (
            <Tooltip title={t('passports.copy_passport_id')}>
              <IconButton
                size="small"
                onClick={event =>
                  void handleCopyPassportId(event, passport.passportId)
                }
              >
                <ContentCopyOutlinedIcon fontSize="inherit" />
              </IconButton>
            </Tooltip>
          )}
        </div>
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {passport.product?.name ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {passport.actor?.name ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {passport.status ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {passport.validFrom
          ? dayjs(passport.validFrom).format('DD.MM.YYYY')
          : ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {passport.validTo ? dayjs(passport.validTo).format('DD.MM.YYYY') : ''}
      </TableCell>
      <TableCell align="right">
        {canEditPassport && (
          <IconButton
            onClick={event => {
              event.stopPropagation();
              router.push(`/passports/${passport.id}/edit`);
            }}
          >
            <EditOutlinedIcon />
          </IconButton>
        )}
      </TableCell>
    </TableRow>
  );
};

export default PassportsTableRow;
