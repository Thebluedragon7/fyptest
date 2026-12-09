import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";

export function ErrorPage({ error }: ErrorComponentProps) {
  return (
    <div className="container-fluid">
      <div className="text-center py-5">
        <h1 className="h3 text-gray-800">Something went wrong</h1>
        <p className="text-gray-600">
          {error instanceof Error ? error.message : "Unexpected error"}
        </p>
        <Link to="/admin/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
