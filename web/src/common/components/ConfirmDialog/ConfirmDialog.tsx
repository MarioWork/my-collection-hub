import type { ReactNode } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@components/ui/alert-dialog';
import InlineAlert from '@components/InlineAlert';
import ConfirmDialogFooter from './components/ConfirmDialogFooter';

type Props = {
  isOpen: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  isDestructive?: boolean;
  isPending?: boolean;
  // Why the last confirm failed, shown in the dialog as an alert (announced by screen readers).
  errorMessage?: string;
  onConfirm: () => void;
  onClose: () => void;
};

// A local-state confirmation for anything not undoable. Undoable writes use a toast with Undo instead.
function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  isDestructive = false,
  isPending = false,
  errorMessage,
  onConfirm,
  onClose,
}: Props) {
  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {errorMessage ? <InlineAlert tone="error">{errorMessage}</InlineAlert> : null}
        <ConfirmDialogFooter
          confirmLabel={confirmLabel}
          isDestructive={isDestructive}
          isPending={isPending}
          onConfirm={onConfirm}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmDialog;
