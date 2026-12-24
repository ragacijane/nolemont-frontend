'use client';

import { useTranslation } from 'react-i18next';
import type { SvgIconComponent } from '@mui/icons-material';
import { Box, IconButton, TableCell, Tooltip } from '@mui/material';

interface TableIconButtonProps {
  label: string;
  icon: SvgIconComponent;
  onClick: () => void;
  color?: 'default' | 'error';
  disabled?: boolean;
}

/**
 * Icon-only action for table rows. Stops click and key propagation
 * so that the action does not expand or collapse a clickable row.
 */
export function TableIconButton({
  label,
  icon: Icon,
  onClick,
  color = 'default',
  disabled = false,
}: TableIconButtonProps) {
  return (
    <Tooltip title={label}>
      {/* the span keeps the tooltip working when the button is disabled */}
      <Box component="span" sx={{ display: 'inline-flex' }}>
        <IconButton
          size="small"
          aria-label={label}
          color={color}
          disabled={disabled}
          onClick={event => {
            event.stopPropagation();
            onClick();
          }}
          onKeyDown={event => event.stopPropagation()}
          sx={{ p: 0.75 }}
        >
          <Icon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Tooltip>
  );
}

/** The actions header is visually empty but named for screen readers. */
export function TableActionsHeadCell() {
  const { t } = useTranslation();
  return (
    <TableCell
      aria-label={t('common.actions')}
      sx={{ bgcolor: 'grey.50', width: '1%' }}
    />
  );
}

/** Cell with actions grouped at the right edge of the row. */
export function TableActionsCell({ children }: { children: React.ReactNode }) {
  return (
    <TableCell
      align="right"
      sx={{ whiteSpace: 'nowrap', py: 0.5, width: '1%' }}
    >
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 0.25,
        }}
      >
        {children}
      </Box>
    </TableCell>
  );
}
