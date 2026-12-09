import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { humanQuery, humansQuery, statsQuery } from "@/lib/queries";
import type { Human, HumanUpdateInput } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { HumanForm, type HumanFormValues } from "@/components/forms/HumanForm";

export const Route = createFileRoute("/_authenticated/admin/humans/$humanId/edit")({
  component: EditHumanPage,
});

function EditHumanPage() {
  const { humanId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const human = useQuery({ ...humanQuery(humanId), enabled: Boolean(humanId) });

  const updateHuman = useMutation({
    mutationFn: (values: HumanFormValues) => {
      const payload: HumanUpdateInput = {
        name: values.name,
        age: values.age,
        email: values.email,
        phone: values.phone,
        verified: values.verified,
        ...(values.password ? { password: values.password } : {}),
      };

      return apiFetch<Human>(`/api/admin/humans/${humanId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: humansQuery.queryKey }),
        queryClient.invalidateQueries({
          queryKey: humanQuery(humanId).queryKey,
        }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      await navigate({ to: "/admin/humans" });
    },
  });

  return (
    <>
      <PageHeader title="Edit Human" description="Update this person's details." />
      <div className="card shadow mb-4">
        <div className="card-body">
          {human.isLoading ? <Loading label="Loading human…" /> : null}
          {human.error ? <Alert variant="danger">{human.error.message}</Alert> : null}
          {human.data ? (
            <HumanForm
              mode="edit"
              initial={human.data}
              busy={updateHuman.isPending}
              error={updateHuman.error instanceof Error ? updateHuman.error.message : null}
              onSubmit={(values) => updateHuman.mutate(values)}
              onCancel={() => void navigate({ to: "/admin/humans" })}
            />
          ) : null}
        </div>
      </div>
    </>
  );
}
