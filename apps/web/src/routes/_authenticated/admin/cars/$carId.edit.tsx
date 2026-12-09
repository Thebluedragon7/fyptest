import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { carQuery, carsQuery, humansQuery, statsQuery } from "@/lib/queries";
import type { Car } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { CarForm } from "@/components/forms/CarForm";

export const Route = createFileRoute("/_authenticated/admin/cars/$carId/edit")({
  component: EditCarPage,
});

function EditCarPage() {
  const { carId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const car = useQuery({ ...carQuery(carId), enabled: Boolean(carId) });
  const humans = useQuery(humansQuery);

  const updateCar = useMutation({
    mutationFn: (data: FormData) =>
      apiFetch<Car>(`/api/admin/cars/${carId}`, {
        method: "PATCH",
        body: data,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: carsQuery.queryKey }),
        queryClient.invalidateQueries({
          queryKey: carQuery(carId).queryKey,
        }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      await navigate({ to: "/admin/cars" });
    },
  });

  return (
    <>
      <PageHeader title="Edit Car" description="Update this vehicle's details." />
      <div className="card shadow mb-4">
        <div className="card-body">
          {car.isLoading || humans.isLoading ? <Loading label="Loading car…" /> : null}
          {car.error ? <Alert variant="danger">{car.error.message}</Alert> : null}
          {car.data ? (
            <CarForm
              mode="edit"
              initial={car.data}
              humans={humans.data ?? []}
              busy={updateCar.isPending}
              error={updateCar.error instanceof Error ? updateCar.error.message : null}
              onSubmit={(data) => updateCar.mutate(data)}
              onCancel={() => void navigate({ to: "/admin/cars" })}
            />
          ) : null}
        </div>
      </div>
    </>
  );
}
