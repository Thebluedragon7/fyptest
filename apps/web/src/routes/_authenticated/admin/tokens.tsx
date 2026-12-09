import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { statsQuery, tokensQuery } from "@/lib/queries";
import { formatDate, truncate } from "@/lib/format";
import type { TokenRecord } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export const Route = createFileRoute("/_authenticated/admin/tokens")({
  component: TokensPage,
});

function TokensPage() {
  const tokens = useQuery(tokensQuery);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<TokenRecord | null>(null);

  const deleteToken = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/api/admin/tokens/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tokensQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      setDeleteTarget(null);
    },
  });

  return (
    <>
      <PageHeader title="Tokens" description="Active refresh tokens issued to humans." />

      {tokens.error ? <Alert variant="danger">{tokens.error.message}</Alert> : null}

      {tokens.isLoading ? (
        <Loading label="Loading tokens…" />
      ) : tokens.data && tokens.data.length > 0 ? (
        <div className="card shadow mb-4">
          <div className="card-header py-3">
            <h6 className="m-0 font-weight-bold text-primary">Token Table</h6>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-bordered" width="100%">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Human</th>
                    <th>Email</th>
                    <th>Created</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.data.map((token) => (
                    <tr key={token.id}>
                      <td title={token.id}>{truncate(token.id, 8)}</td>
                      <td>{token.human?.name ?? "Unknown"}</td>
                      <td>{token.human?.email ?? "—"}</td>
                      <td>{formatDate(token.createdAt)}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => setDeleteTarget(token)}
                        >
                          Revoke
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
          icon="fa-key"
          title="No tokens yet"
          message="Refresh tokens appear here after a human logs in."
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Revoke token?"
        confirmLabel="Revoke Token"
        busy={deleteToken.isPending}
        error={deleteToken.error instanceof Error ? deleteToken.error.message : null}
        onCancel={() => {
          setDeleteTarget(null);
          deleteToken.reset();
        }}
        onConfirm={() => {
          if (deleteTarget) {
            deleteToken.mutate(deleteTarget.id);
          }
        }}
      >
        <p className="mb-0">
          Revoking this token signs out the associated human on their next refresh attempt.
        </p>
      </ConfirmDialog>
    </>
  );
}
