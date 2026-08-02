import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { Button } from '../Button/Button';

interface ConfirmStatusDialogProps {
  open: boolean;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmStatusDialog({ open, isLoading = false, onClose, onConfirm }: ConfirmStatusDialogProps) {
  return (
    <Dialog open={open} onClose={isLoading ? undefined : onClose} aria-labelledby="cancel-order-dialog-title">
      <DialogTitle id="cancel-order-dialog-title">Cancelar pedido</DialogTitle>
      <DialogContent>
        <DialogContentText>Deseja cancelar este pedido?</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
          Voltar
        </Button>
        <Button type="button" variant="danger" onClick={onConfirm} isLoading={isLoading}>
          Cancelar pedido
        </Button>
      </DialogActions>
    </Dialog>
  );
}
