import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { statsQuery } from "@/lib/queries";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Alert } from "@/components/ui/Alert";
import { Loading } from "@/components/ui/Loading";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  component: DashboardPage,
});

const links = [
  {
    to: "/admin/humans",
    title: "Humans",
    description: "Manage registered people and their verification state.",
    icon: "fa-users",
  },
  {
    to: "/admin/cars",
    title: "Cars",
    description: "Manage vehicles and their owners.",
    icon: "fa-car",
  },
  {
    to: "/admin/users",
    title: "Admins",
    description: "Manage dashboard administrators.",
    icon: "fa-user-shield",
  },
  {
    to: "/admin/tokens",
    title: "Tokens",
    description: "Review and revoke refresh tokens.",
    icon: "fa-key",
  },
] as const;

function DashboardPage() {
  const stats = useQuery(statsQuery);

  return (
    <>
      <PageHeader title="Dashboard" description="A quick view of the data in your application." />

      {stats.error ? <Alert variant="danger">{stats.error.message}</Alert> : null}

      {stats.isLoading ? (
        <Loading label="Loading statistics…" />
      ) : (
        <div className="row">
          <StatCard
            label="Humans"
            value={stats.data?.humans ?? 0}
            icon="fa-users"
            color="primary"
          />
          <StatCard label="Cars" value={stats.data?.cars ?? 0} icon="fa-car" color="success" />
          <StatCard
            label="Admins"
            value={stats.data?.admins ?? 0}
            icon="fa-user-shield"
            color="info"
          />
          <StatCard label="Tokens" value={stats.data?.tokens ?? 0} icon="fa-key" color="warning" />
        </div>
      )}

      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">Jump back in</h6>
        </div>
        <div className="card-body">
          <div className="row">
            {links.map((link) => (
              <div className="col-lg-6 mb-3" key={link.to}>
                <Link to={link.to} className="card border-left-primary h-100 text-decoration-none">
                  <div className="card-body d-flex align-items-start">
                    <div className="mr-3">
                      <i className={`fas ${link.icon} fa-2x text-primary`} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="h6 text-gray-800 mb-1">{link.title}</h3>
                      <p className="text-gray-600 mb-0">{link.description}</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
