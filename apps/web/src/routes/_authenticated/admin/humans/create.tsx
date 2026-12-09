import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { humansQuery, statsQuery } from "@/lib/queries";
import type { Human } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { HumanForm, type HumanFormValues } from "@/components/forms/HumanForm";

export const Route = createFileRoute("/_authenticated/admin/humans/create")({
  component: CreateHumanPage,
});

function CreateHumanPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createHuman = useMutation({
    mutationFn: (values: HumanFormValues) =>
      apiFetch<Human>("/api/admin/humans", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: humansQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      await navigate({ to: "/admin/humans" });
    },
  });

  return (
    <>
      <PageHeader title="Create Human" description="Add a new person to the application." />
      <div className="card shadow mb-4">
        <div className="card-body">
          <HumanForm
            mode="create"
            busy={createHuman.isPending}
            error={createHuman.error instanceof Error ? createHuman.error.message : null}
            onSubmit={(values) => createHuman.mutate(values)}
            onCancel={() => void navigate({ to: "/admin/humans" })}
          />
        </div>
      </div>
    </>
  );
}
