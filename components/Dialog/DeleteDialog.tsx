import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  IconButton,
} from '@mui/material';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';

/**
 * Props for the DeleteDialog component
 * @category Components
 */
interface DeleteDialogProps {
  /** Controls whether the dialog is open or closed */
  open: boolean;
  /** Function to call when the dialog should be closed */
  handleClose: () => void;
  /** Function to call when the delete action is confirmed */
  handleDelete: () => void;
}

/**
 * Props for the DeleteDialogButton component
 * @category Components
 */
interface DeleteDialogButtonProps {
  /** Function to call when the button is clicked to open the dialog */
  handleClickOpen: () => void;
}

/**
 * Confirmation dialog component for delete operations.
 *
 * Features:
 * - Internationalized text using react-i18next
 * - Material-UI Dialog with proper styling
 * - Cancel and confirm buttons with proper event handling
 * - Prevents event bubbling to avoid unintended actions
 *
 * @param open - Controls dialog visibility
 * @param handleClose - Function to close the dialog
 * @param handleDelete - Function to execute delete operation
 * @returns React component for delete confirmation dialog
 *
 * @category Components
 * @example
 * ```tsx
 * const [open, setOpen] = useState(false);
 *
 * <DeleteDialog
 *   open={open}
 *   handleClose={() => setOpen(false)}
 *   handleDelete={() => {
 *     // Perform delete operation
 *     setOpen(false);
 *   }}
 * />
 * ```
 */
const DeleteDialog = ({
  open,
  handleClose,
  handleDelete,
}: DeleteDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{t('delete_dialog.delete_dialog_title')}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t('delete_dialog.delete_dialog_content')}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ padding: '0 1.6rem 1.6rem 0' }}>
        <Button sx={{ marginRight: '0.8rem' }} onClick={handleClose}>
          {t('general.cancel')}
        </Button>
        <Button
          variant="contained"
          onClick={event => {
            event.stopPropagation();
            handleDelete();
          }}
        >
          {t('general.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

/**
 * Icon button component that opens the delete confirmation dialog.
 *
 * Features:
 * - Material-UI IconButton with delete icon
 * - Prevents event bubbling to avoid unintended actions
 * - Integrates with the DeleteDialog component
 *
 * @param handleClickOpen - Function to open the delete dialog
 * @returns React component for delete button
 *
 * @category Components
 * @example
 * ```tsx
 * const [open, setOpen] = useState(false);
 *
 * <DeleteDialogButton handleClickOpen={() => setOpen(true)} />
 * <DeleteDialog
 *   open={open}
 *   handleClose={() => setOpen(false)}
 *   handleDelete={handleDelete}
 * />
 * ```
 */
const DeleteDialogButton = ({ handleClickOpen }: DeleteDialogButtonProps) => {
  return (
    <IconButton
      onClick={event => {
        event.stopPropagation();
        handleClickOpen();
      }}
    >
      <DeleteOutlineOutlinedIcon />
    </IconButton>
  );
};

export { DeleteDialog, DeleteDialogButton };
