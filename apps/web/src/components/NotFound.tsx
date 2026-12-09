import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <div className="container-fluid">
      <div className="text-center py-5">
        <div className="error mx-auto" data-text="404">
          404
        </div>
        <p className="lead text-gray-800 mb-5">Page Not Found</p>
        <p className="text-gray-500 mb-4">It looks like you found a glitch in the matrix.</p>
        <Link to="/admin/dashboard" className="btn btn-primary">
          &larr; Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
