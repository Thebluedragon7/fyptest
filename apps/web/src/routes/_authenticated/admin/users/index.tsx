import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { adminsQuery, statsQuery } from "@/lib/queries";
import { formatDate, fullName, truncate } from "@/lib/format";
import type { AdminUser } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export const Route = createFileRoute("/_authenticated/admin/users/")({
  component: AdminsPage,
});

function AdminsPage() {
  const admins = useQuery(adminsQuery);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const deleteAdmin = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/api/admin/admins/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      setDeleteTarget(null);
    },
  });

  return (
    <>
      <PageHeader
        title="Admins"
        description="Accounts that can access this dashboard."
        actions={
          <Link to="/admin/users/create" className="btn btn-primary">
            <i className="fas fa-plus fa-sm mr-2" aria-hidden="true" />
            Create Admin
          </Link>
        }
      />

      {admins.error ? <Alert variant="danger">{admins.error.message}</Alert> : null}

      {admins.isLoading ? (
        <Loading label="Loading admins…" />
      ) : admins.data && admins.data.length > 0 ? (
        <div className="card shadow mb-4">
          <div className="card-header py-3">
            <h6 className="m-0 font-weight-bold text-primary">Admin Table</h6>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-bordered" width="100%">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Created</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.data.map((admin) => (
                    <tr key={admin.id}>
                      <td title={admin.id}>{truncate(admin.id, 8)}</td>
                      <td>{fullName(admin)}</td>
                      <td>@{admin.username}</td>
                      <td>{formatDate(admin.createdAt)}</td>
                      <td className="text-right text-nowrap">
                        <Link
                          to="/admin/users/$adminId/edit"
                          params={{ adminId: admin.id }}
                          className="btn btn-sm btn-primary mr-1"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => setDeleteTarget(admin)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          icon="fa-user-shield"
          title="No admins yet"
          message="Create an admin account to delegate dashboard access."
          action={
            <Link to="/admin/users/create" className="btn btn-primary">
              Create Admin
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete admin?"
        confirmLabel="Delete Admin"
        busy={deleteAdmin.isPending}
        error={deleteAdmin.error instanceof Error ? deleteAdmin.error.message : null}
        onCancel={() => {
          setDeleteTarget(null);
          deleteAdmin.reset();
        }}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAdmin.mutate(deleteTarget.id);
          }
        }}
      >
        <p className="mb-0">
          This permanently deletes{" "}
          <strong>{deleteTarget ? fullName(deleteTarget) : "this admin"}</strong>. You cannot delete
          the last remaining admin.
        </p>
      </ConfirmDialog>
    </>
  );
}
