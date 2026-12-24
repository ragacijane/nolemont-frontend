'use client';

import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';

export interface ConfirmDeleteDialogProps {
  open: boolean;
  title: string;
  description?: string;
  /** Name of the record being deleted, e.g. "Makita DDF482". */
  entityName: string;
  /** Extra label under the name, e.g. "ID: NM-001". */
  entityMeta?: string;
  /** Text of the confirm button, "delete" by default. */
  confirmLabel?: string;
  /** Leaves out the warning that the action cannot be undone. */
  reversible?: boolean;
  loading?: boolean;
  /** Delete error (e.g. a business rule); the dialog stays open. */
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDeleteDialog({
  open,
  title,
  description,
  entityName,
  entityMeta,
  confirmLabel,
  reversible = false,
  loading = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDeleteDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      open={open}
      onClose={() => !loading && onClose()}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Box
            sx={{
              px: 1.5,
              py: 1,
              borderRadius: 2,
              bgcolor: 'grey.50',
              border: theme => `1px solid ${theme.palette.divider}`,
            }}
          >
            <Typography fontWeight={700}>{entityName}</Typography>
            {entityMeta && (
              <Typography variant="caption" color="text.secondary">
                {entityMeta}
              </Typography>
            )}
          </Box>
          <DialogContentText>
            {description ?? t('common.delete_question')}{' '}
            {!reversible && t('common.cannot_be_undone')}
          </DialogContentText>
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={loading}>
          {t('common.cancel')}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={16} color="inherit" /> : undefined
          }
        >
          {confirmLabel ?? t('common.confirm_delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
