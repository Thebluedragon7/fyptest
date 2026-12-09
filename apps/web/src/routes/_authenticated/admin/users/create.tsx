import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { adminsQuery, statsQuery } from "@/lib/queries";
import type { AdminUser } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminForm, type AdminFormValues } from "@/components/forms/AdminForm";

export const Route = createFileRoute("/_authenticated/admin/users/create")({
  component: CreateAdminPage,
});

function CreateAdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createAdmin = useMutation({
    mutationFn: (values: AdminFormValues) =>
      apiFetch<AdminUser>("/api/admin/admins", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      await navigate({ to: "/admin/users" });
    },
  });

  return (
    <>
      <PageHeader title="Create Admin" description="Add another dashboard administrator." />
      <div className="card shadow mb-4">
        <div className="card-body">
          <AdminForm
            mode="create"
            busy={createAdmin.isPending}
            error={createAdmin.error instanceof Error ? createAdmin.error.message : null}
            onSubmit={(values) => createAdmin.mutate(values)}
            onCancel={() => void navigate({ to: "/admin/users" })}
          />
        </div>
      </div>
    </>
  );
}
