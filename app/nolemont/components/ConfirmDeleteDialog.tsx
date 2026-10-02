'use client';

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
  /** Naziv zapisa koji se briše, npr. "Makita DDF482". */
  entityName: string;
  /** Dodatna oznaka ispod naziva, npr. "ID: NM-001". */
  entityMeta?: string;
  loading?: boolean;
  /** Greška brisanja (npr. poslovno pravilo); dijalog ostaje otvoren. */
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDeleteDialog({
  open,
  title,
  description = 'Da li ste sigurni da želite da obrišete ovaj zapis?',
  entityName,
  entityMeta,
  loading = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDeleteDialogProps) {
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
            {description} Ova akcija se ne može poništiti.
          </DialogContentText>
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={loading}>
          Otkaži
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
          Da, obriši
        </Button>
      </DialogActions>
    </Dialog>
  );
}
