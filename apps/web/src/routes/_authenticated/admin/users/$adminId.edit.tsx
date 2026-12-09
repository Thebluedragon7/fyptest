import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { adminQuery, adminsQuery, statsQuery } from "@/lib/queries";
import type { AdminUpdateInput, AdminUser } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { AdminForm, type AdminFormValues } from "@/components/forms/AdminForm";

export const Route = createFileRoute("/_authenticated/admin/users/$adminId/edit")({
  component: EditAdminPage,
});

function EditAdminPage() {
  const { adminId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const admin = useQuery({ ...adminQuery(adminId), enabled: Boolean(adminId) });

  const updateAdmin = useMutation({
    mutationFn: (values: AdminFormValues) => {
      const payload: AdminUpdateInput = {
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        ...(values.password ? { password: values.password } : {}),
      };

      return apiFetch<AdminUser>(`/api/admin/admins/${adminId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminsQuery.queryKey }),
        queryClient.invalidateQueries({
          queryKey: adminQuery(adminId).queryKey,
        }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      await navigate({ to: "/admin/users" });
    },
  });

  return (
    <>
      <PageHeader title="Edit Admin" description="Update this administrator's account." />
      <div className="card shadow mb-4">
        <div className="card-body">
          {admin.isLoading ? <Loading label="Loading admin…" /> : null}
          {admin.error ? <Alert variant="danger">{admin.error.message}</Alert> : null}
          {admin.data ? (
            <AdminForm
              mode="edit"
              initial={admin.data}
              busy={updateAdmin.isPending}
              error={updateAdmin.error instanceof Error ? updateAdmin.error.message : null}
              onSubmit={(values) => updateAdmin.mutate(values)}
              onCancel={() => void navigate({ to: "/admin/users" })}
            />
          ) : null}
        </div>
      </div>
    </>
  );
}
