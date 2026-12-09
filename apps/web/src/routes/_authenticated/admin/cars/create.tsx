import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { carsQuery, humansQuery, statsQuery } from "@/lib/queries";
import type { Car } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { CarForm } from "@/components/forms/CarForm";

export const Route = createFileRoute("/_authenticated/admin/cars/create")({
  component: CreateCarPage,
});

function CreateCarPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const humans = useQuery(humansQuery);

  const createCar = useMutation({
    mutationFn: (data: FormData) =>
      apiFetch<Car>("/api/admin/cars", {
        method: "POST",
        body: data,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: carsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      await navigate({ to: "/admin/cars" });
    },
  });

  return (
    <>
      <PageHeader title="Create Car" description="Add a vehicle and assign it to a human." />
      <div className="card shadow mb-4">
        <div className="card-body">
          {humans.error ? (
            <Alert variant="warning">Could not load humans: {humans.error.message}</Alert>
          ) : null}
          {humans.isLoading ? (
            <Loading label="Loading humans…" />
          ) : (
            <CarForm
              mode="create"
              humans={humans.data ?? []}
              busy={createCar.isPending}
              error={createCar.error instanceof Error ? createCar.error.message : null}
              onSubmit={(data) => createCar.mutate(data)}
              onCancel={() => void navigate({ to: "/admin/cars" })}
            />
          )}
        </div>
      </div>
    </>
  );
}
