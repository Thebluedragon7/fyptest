import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { logoutAdmin } from "@/lib/auth";
import { sessionQuery } from "@/lib/queries";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Footer } from "./Footer";
import { ScrollTopButton } from "./ScrollTopButton";
import { LogoutModal } from "./LogoutModal";

export function AdminLayout({ children }: { children: ReactNode }) {
  const [sidebarToggled, setSidebarToggled] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: user = null } = useQuery(sessionQuery);

  const logout = useMutation({
    mutationFn: logoutAdmin,
    onSuccess: async () => {
      queryClient.clear();
      await router.navigate({ to: "/login", replace: true });
    },
  });

  const logoutError = logout.error instanceof Error ? logout.error.message : null;

  return (
    <>
      <div id="wrapper" className={sidebarToggled ? "toggled" : undefined}>
        <Sidebar toggled={sidebarToggled} onToggle={() => setSidebarToggled((value) => !value)} />

        <div id="content-wrapper" className="d-flex flex-column">
          <div id="content">
            <Topbar
              user={user}
              onToggleSidebar={() => setSidebarToggled((value) => !value)}
              onLogout={() => setLogoutOpen(true)}
            />
            <div className="container-fluid py-4">{children}</div>
          </div>
          <Footer />
        </div>
      </div>

      <ScrollTopButton />
      <LogoutModal
        open={logoutOpen}
        busy={logout.isPending}
        error={logoutError}
        onCancel={() => {
          setLogoutOpen(false);
          logout.reset();
        }}
        onConfirm={() => logout.mutate()}
      />
    </>
  );
}
