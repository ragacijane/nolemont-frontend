'use client';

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
 * Icon-only akcija za redove tabela. Zaustavlja propagaciju klika i tastature
 * kako akcija ne bi otvorila/zatvorila klikabilan red.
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
      {/* span omogućava tooltip i kada je dugme disabled */}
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

/** Zaglavlje kolone sa akcijama je namerno prazno (vidljivo), ali imenovano za čitače ekrana. */
export function TableActionsHeadCell() {
  return (
    <TableCell aria-label="Akcije" sx={{ bgcolor: 'grey.50', width: '1%' }} />
  );
}

/** Ćelija sa akcijama, kompaktno grupisanim uz desnu ivicu reda. */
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
