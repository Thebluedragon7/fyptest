import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { carsQuery, statsQuery } from "@/lib/queries";
import { formatDate, truncate } from "@/lib/format";
import type { Car } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export const Route = createFileRoute("/_authenticated/admin/cars/")({
  component: CarsPage,
});

function CarsPage() {
  const cars = useQuery(carsQuery);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Car | null>(null);

  const deleteCar = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/api/admin/cars/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: carsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: statsQuery.queryKey }),
      ]);
      setDeleteTarget(null);
    },
  });

  return (
    <>
      <PageHeader
        title="Cars"
        description="Vehicles registered in the application."
        actions={
          <Link to="/admin/cars/create" className="btn btn-primary">
            <i className="fas fa-plus fa-sm mr-2" aria-hidden="true" />
            Create Car
          </Link>
        }
      />

      {cars.error ? <Alert variant="danger">{cars.error.message}</Alert> : null}

      {cars.isLoading ? (
        <Loading label="Loading cars…" />
      ) : cars.data && cars.data.length > 0 ? (
        <div className="card shadow mb-4">
          <div className="card-header py-3">
            <h6 className="m-0 font-weight-bold text-primary">Car Table</h6>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-bordered" width="100%">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Model</th>
                    <th>Owner</th>
                    <th>Created</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.data.map((car) => (
                    <tr key={car.id}>
                      <td title={car.id}>{truncate(car.id, 8)}</td>
                      <td>
                        <img
                          src={car.image}
                          alt={car.name}
                          className="rounded"
                          style={{
                            width: 64,
                            height: 48,
                            objectFit: "cover",
                          }}
                        />
                      </td>
                      <td>{car.name}</td>
                      <td>{car.model}</td>
                      <td>
                        {car.human ? (
                          <>
                            {car.human.name}
                            <div className="small text-gray-600">{car.human.email}</div>
                          </>
                        ) : (
                          <span className="text-gray-500">Unassigned</span>
                        )}
                      </td>
                      <td>{formatDate(car.createdAt)}</td>
                      <td className="text-right text-nowrap">
                        <Link
                          to="/admin/cars/$carId/edit"
                          params={{ carId: car.id }}
                          className="btn btn-sm btn-primary mr-1"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => setDeleteTarget(car)}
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
          icon="fa-car"
          title="No cars yet"
          message="Create the first car record to get started."
          action={
            <Link to="/admin/cars/create" className="btn btn-primary">
              Create Car
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete car?"
        confirmLabel="Delete Car"
        busy={deleteCar.isPending}
        error={deleteCar.error instanceof Error ? deleteCar.error.message : null}
        onCancel={() => {
          setDeleteTarget(null);
          deleteCar.reset();
        }}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCar.mutate(deleteTarget.id);
          }
        }}
      >
        <p className="mb-0">
          This permanently deletes <strong>{deleteTarget?.name}</strong> and its uploaded image.
          This action cannot be undone.
        </p>
      </ConfirmDialog>
    </>
  );
}
