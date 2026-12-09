import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="d-sm-flex align-items-center justify-content-between mb-4">
      <div>
        <h1 className="h3 mb-1 text-gray-800">{title}</h1>
        {description ? <p className="mb-0 text-gray-600">{description}</p> : null}
      </div>
      {actions ? <div className="mt-3 mt-sm-0">{actions}</div> : null}
    </div>
  );
}
