import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { humansQuery, statsQuery } from "@/lib/queries";
import { formatDate, truncate } from "@/lib/format";
import type { Human } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export const Route = createFileRoute("/_authenticated/admin/humans/")({
  component: HumansPage,
});

function HumansPage() {
  const humans = useQuery(humansQuery);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Human | null>(null);

  const deleteHuman = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/api/admin/humans/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: humansQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      setDeleteTarget(null);
    },
  });

  return (
    <>
      <PageHeader
        title="Humans"
        description="People registered in the application."
        actions={
          <Link to="/admin/humans/create" className="btn btn-primary">
            <i className="fas fa-plus fa-sm mr-2" aria-hidden="true" />
            Create Human
          </Link>
        }
      />

      {humans.error ? <Alert variant="danger">{humans.error.message}</Alert> : null}

      {humans.isLoading ? (
        <Loading label="Loading humans…" />
      ) : humans.data && humans.data.length > 0 ? (
        <div className="card shadow mb-4">
          <div className="card-header py-3">
            <h6 className="m-0 font-weight-bold text-primary">Human Table</h6>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-bordered" width="100%">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Cars</th>
                    <th>Created</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {humans.data.map((human) => (
                    <tr key={human.id}>
                      <td title={human.id}>{truncate(human.id, 8)}</td>
                      <td>{human.name}</td>
                      <td>{human.age}</td>
                      <td>{human.email}</td>
                      <td>{human.phone}</td>
                      <td>
                        <VerifiedBadge verified={human.verified} />
                      </td>
                      <td>{human.cars?.length ?? 0}</td>
                      <td>{formatDate(human.createdAt)}</td>
                      <td className="text-right text-nowrap">
                        <Link
                          to="/admin/humans/$humanId/edit"
                          params={{ humanId: human.id }}
                          className="btn btn-sm btn-primary mr-1"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => setDeleteTarget(human)}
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
          icon="fa-users"
          title="No humans yet"
          message="Create the first human record to get started."
          action={
            <Link to="/admin/humans/create" className="btn btn-primary">
              Create Human
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete human?"
        confirmLabel="Delete Human"
        busy={deleteHuman.isPending}
        error={deleteHuman.error instanceof Error ? deleteHuman.error.message : null}
        onCancel={() => {
          setDeleteTarget(null);
          deleteHuman.reset();
        }}
        onConfirm={() => {
          if (deleteTarget) {
            deleteHuman.mutate(deleteTarget.id);
          }
        }}
      >
        <p className="mb-0">
          This permanently deletes <strong>{deleteTarget?.name}</strong> and unlinks their cars.
          This action cannot be undone.
        </p>
      </ConfirmDialog>
    </>
  );
}
