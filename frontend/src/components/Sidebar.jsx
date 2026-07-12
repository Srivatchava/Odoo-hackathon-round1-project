import {
  LayoutDashboard,
  Truck,
  Users,
  Route,
  Wrench,
  ChartNoAxesCombined,
  LogOut,
  Wallet,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth, ROLE_LABELS } from "../context/AuthContext";

// Every item is visible to all authenticated roles by default.
// `roles` restricts a nav item to specific roles when present.
const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Fleet Management", icon: Truck, path: "/fleet" },
  { label: "Drivers", icon: Users, path: "/drivers" },
  { label: "Trips", icon: Route, path: "/trips" },
  { label: "Maintenance", icon: Wrench, path: "/maintenance" },
  { label: "Expenses", icon: Wallet, path: "/expenses" },
  { label: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
];

function initials(name = "") {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-border bg-surface px-4 py-6">
      <div className="mb-10 flex items-center gap-3 px-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
          <Truck size={22} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-text-primary">TransitOps</h1>
          <p className="text-xs text-text-secondary">
            Smart Transport Operations
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {menuItems.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={label}
            to={path}
            className={({ isActive }) =>
              `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-text-secondary hover:bg-background hover:text-text-primary"
              }`
            }
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-xl p-3 text-left transition hover:bg-background"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
          {user ? initials(user.name) : "?"}
        </div>

        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-semibold text-text-primary">
            {user?.name || "Guest"}
          </p>
          <p className="truncate text-xs text-text-secondary">
            {user ? ROLE_LABELS[user.role] : ""}
          </p>
        </div>

        <LogOut size={17} className="text-text-secondary" />
      </button>
    </aside>
  );
}

export default Sidebar;
