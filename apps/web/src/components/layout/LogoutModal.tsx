import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface LogoutModalProps {
  open: boolean;
  busy: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LogoutModal({ open, busy, error, onCancel, onConfirm }: LogoutModalProps) {
  return (
    <ConfirmDialog
      open={open}
      title="Ready to Leave?"
      confirmLabel="Logout"
      confirmVariant="primary"
      busy={busy}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      Select “Logout” below if you are ready to end your current session.
    </ConfirmDialog>
  );
}
