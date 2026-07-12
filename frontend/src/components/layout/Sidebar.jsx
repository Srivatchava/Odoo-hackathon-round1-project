import {
    LayoutDashboard,
    Truck,
    Users,
    Route,
    Wrench,
    ChartNoAxesCombined,
    ChevronDown,
    Wallet,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const menuItems = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/dashboard",
    },
    {
        label: "Drivers",
        icon: Users,
        path: "/drivers",
    },
    {
        label: "Fleet Management",
        icon: Truck,
        path: "/fleet",
    },
    {
        label: "Trips",
        icon: Route,
        path: "/trips",
    },
    {
        label: "Maintenance",
        icon: Wrench,
        path: "/maintenance",
    },
    {
        label: "Expenses",
        icon: Wallet,
        path: "/expenses",
    },
    {
        label: "Analytics",
        icon: ChartNoAxesCombined,
        path: "/analytics",
    },
];

function Sidebar() {
    return (
        <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-border bg-surface px-4 py-6">
            <div className="mb-10 flex items-center gap-3 px-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                    <Truck size={22} />
                </div>

                <div>
                    <h1 className="text-xl font-bold text-text-primary">TransiOps</h1>
                    <p className="text-xs text-text-secondary">
                        Industrial Transit Platform
                    </p>
                </div>
            </div>

            <nav className="flex flex-1 flex-col gap-2">
                {menuItems.map(({ label, icon: Icon, path }) => (
                    <NavLink
                        key={label}
                        to={path}
                        className={({ isActive }) =>
                            `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${isActive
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

            <button className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-background">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                    AD
                </div>

                <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm font-semibold text-text-primary">Admin User</p>
                    <p className="truncate text-xs text-text-secondary">
                        admin@transiops.com
                    </p>
                </div>

                <ChevronDown size={17} className="text-text-secondary" />
            </button>
        </aside>
    );
}

export default Sidebar;
