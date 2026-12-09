import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: string;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon = "fa-inbox", title, message, action }: EmptyStateProps) {
  return (
    <div className="text-center py-5">
      <i className={`fas ${icon} fa-3x text-gray-300 mb-3`} aria-hidden="true" />
      <h3 className="h5 text-gray-800">{title}</h3>
      <p className="text-gray-600 mb-3">{message}</p>
      {action}
    </div>
  );
}
