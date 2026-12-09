import type { ReactNode } from "react";

interface AlertProps {
  variant?: "danger" | "success" | "info" | "warning";
  children: ReactNode;
  onClose?: () => void;
}

export function Alert({ variant = "danger", children, onClose }: AlertProps) {
  return (
    <div className={`alert alert-${variant}`} role="alert">
      <div className="d-flex justify-content-between align-items-start gap-2">
        <div>{children}</div>
        {onClose ? (
          <button type="button" className="close" aria-label="Close" onClick={onClose}>
            <span aria-hidden="true">&times;</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
