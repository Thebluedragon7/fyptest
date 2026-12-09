import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { RouterContext } from "@/lib/router-context";
import { NotFound } from "@/components/NotFound";
import { ErrorPage } from "@/components/ErrorPage";

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorPage,
});

function RootComponent() {
  return <Outlet />;
}
