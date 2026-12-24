import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

interface ConfirmationDialogProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
  confirmColor?: 'primary' | 'error';
}

const ConfirmationDialog = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onClose,
  onConfirm,
  confirmColor = 'primary',
}: ConfirmationDialogProps) => {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{title ?? t('general.confirm_question')}</DialogTitle>
      {description && (
        <DialogContent>
          <DialogContentText>{description}</DialogContentText>
        </DialogContent>
      )}
      <DialogActions sx={{ padding: '0 1.6rem 1.6rem 0' }}>
        <Button sx={{ marginRight: '0.8rem' }} onClick={onClose}>
          {cancelLabel ?? t('general.cancel')}
        </Button>
        <Button
          variant="contained"
          color={confirmColor}
          onClick={event => {
            event.stopPropagation();
            onConfirm();
          }}
        >
          {confirmLabel ?? t('general.yes')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
