'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { IconButton, Skeleton, TableCell, TableRow } from '@mui/material';
import { useTranslation } from 'react-i18next';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { ProductResponseDto } from '@/core/api-types';
import { useCapabilities } from '@/components/auth/useCapabilities';

interface Props {
  product?: ProductResponseDto;
  isEmptyRow?: boolean;
  noData?: boolean;
  rowIndex?: number;
  isLoadingRow?: boolean;
}

const ProductsTableRow: React.FC<Props> = ({
  product,
  isEmptyRow = false,
  noData = false,
  rowIndex = 0,
  isLoadingRow = false,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { canUpdateProduct } = useCapabilities();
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
          <Skeleton variant="text" animation="wave" width="55%" />
        </TableCell>
        <TableCell component="td" scope="row" padding="none">
          <Skeleton variant="text" animation="wave" width="60%" />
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
          {t('products.no_products')}
        </TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell component="td" scope="row"></TableCell>
        <TableCell align="right"></TableCell>
      </TableRow>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <TableRow
      hover
      className="max-md:[&>td]:py-0"
      onClick={event => {
        if (!canUpdateProduct) return;
        event.stopPropagation();
        router.push(`/products/${product.id}/edit`);
      }}
      sx={{
        cursor: canUpdateProduct ? 'pointer' : 'default',
        backgroundColor: rowBackgroundColor,
        borderBottom: '1px solid #E5E7EB',
        height: { xs: '48px', md: '64px' },
      }}
    >
      <TableCell component="td" scope="row" padding="none">
        {product.name ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {product.actor?.name ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {product.sku ?? ''}
      </TableCell>
      <TableCell component="td" scope="row" padding="none">
        {product.serialNumber ?? ''}
      </TableCell>
      <TableCell align="right">
        {canUpdateProduct && (
          <IconButton
            onClick={event => {
              event.stopPropagation();
              router.push(`/products/${product.id}/edit`);
            }}
          >
            <EditOutlinedIcon />
          </IconButton>
        )}
      </TableCell>
    </TableRow>
  );
};

export default ProductsTableRow;
