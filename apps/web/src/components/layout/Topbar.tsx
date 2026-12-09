import { useEffect, useRef, useState } from "react";
import { fullName } from "@/lib/format";
import type { AdminUser } from "@/lib/types";

interface TopbarProps {
  user: AdminUser | null;
  onToggleSidebar: () => void;
  onLogout: () => void;
}

export function Topbar({ user, onToggleSidebar, onLogout }: TopbarProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <nav className="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
      <button
        type="button"
        id="sidebarToggleTop"
        className="btn btn-link d-md-none rounded-circle mr-3"
        aria-label="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <i className="fa fa-bars" aria-hidden="true" />
      </button>

      <ul className="navbar-nav ml-auto">
        <div className="topbar-divider d-none d-sm-block" />
        <li className="nav-item dropdown no-arrow" ref={menuRef}>
          <button
            type="button"
            className="nav-link dropdown-toggle btn btn-link"
            id="userDropdown"
            aria-haspopup="true"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="mr-2 d-none d-lg-inline text-gray-600 small">
              {user ? fullName(user) : "Admin"}
            </span>
            <img className="img-profile rounded-circle" src="/img/undraw_profile.svg" alt="" />
          </button>
          <div
            className={`dropdown-menu dropdown-menu-right shadow animated--grow-in ${
              open ? "show" : ""
            }`}
            aria-labelledby="userDropdown"
          >
            <div className="dropdown-item-text small text-gray-600">
              @{user?.username ?? "admin"}
            </div>
            <div className="dropdown-divider" />
            <button
              type="button"
              className="dropdown-item"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
            >
              <i
                className="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400"
                aria-hidden="true"
              />
              Logout
            </button>
          </div>
        </li>
      </ul>
    </nav>
  );
}
