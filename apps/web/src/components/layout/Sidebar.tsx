import { Link, useRouterState } from "@tanstack/react-router";

interface SidebarProps {
  toggled: boolean;
  onToggle: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: string;
  exact?: boolean;
}

const userItems: NavItem[] = [
  {
    to: "/admin/users",
    label: "Admins",
    icon: "fa-user-shield",
  },
  {
    to: "/admin/humans",
    label: "Humans",
    icon: "fa-users",
  },
];

const objectItems: NavItem[] = [
  {
    to: "/admin/cars",
    label: "Cars",
    icon: "fa-car",
  },
  {
    to: "/admin/tokens",
    label: "Tokens",
    icon: "fa-key",
  },
];

function isActive(pathname: string, item: NavItem): boolean {
  return pathname === item.to || (!item.exact && pathname.startsWith(`${item.to}/`));
}

function SidebarLink({ item, pathname }: { item: NavItem; pathname: string }) {
  return (
    <li className={`nav-item ${isActive(pathname, item) ? "active" : ""}`}>
      <Link to={item.to} className="nav-link">
        <i className={`fas fa-fw ${item.icon}`} aria-hidden="true" />
        <span>{item.label}</span>
      </Link>
    </li>
  );
}

export function Sidebar({ toggled, onToggle }: SidebarProps) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <ul
      className={`navbar-nav bg-gradient-primary sidebar sidebar-dark accordion ${
        toggled ? "toggled" : ""
      }`}
      id="accordionSidebar"
    >
      <Link
        to="/admin/dashboard"
        className="sidebar-brand d-flex align-items-center justify-content-center"
      >
        <div className="sidebar-brand-icon rotate-n-15">
          <i className="fas fa-laugh-wink" aria-hidden="true" />
        </div>
        <div className="sidebar-brand-text mx-3">Human Admin</div>
      </Link>

      <hr className="sidebar-divider my-0" />

      <li className={`nav-item ${pathname === "/admin/dashboard" ? "active" : ""}`}>
        <Link to="/admin/dashboard" className="nav-link">
          <i className="fas fa-fw fa-tachometer-alt" aria-hidden="true" />
          <span>Dashboard</span>
        </Link>
      </li>

      <hr className="sidebar-divider" />
      <div className="sidebar-heading">Users</div>
      {userItems.map((item) => (
        <SidebarLink key={item.to} item={item} pathname={pathname} />
      ))}

      <hr className="sidebar-divider" />
      <div className="sidebar-heading">Objects</div>
      {objectItems.map((item) => (
        <SidebarLink key={item.to} item={item} pathname={pathname} />
      ))}

      <hr className="sidebar-divider d-none d-md-block" />

      <div className="text-center d-none d-md-inline">
        <button
          type="button"
          className="rounded-circle border-0"
          id="sidebarToggle"
          aria-label="Toggle sidebar"
          onClick={onToggle}
        />
      </div>
    </ul>
  );
}
