import { useEffect, useMemo, useState } from "react";
import {
  Truck,
  Route,
  CheckCircle2,
  Wrench,
  Clock,
  UserCheck,
  Gauge,
  MapPin,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { api } from "../lib/api";

const KPI_DEFS = [
  { key: "activeVehicles", title: "Active Vehicles", icon: Truck, color: "primary" },
  { key: "availableVehicles", title: "Available Vehicles", icon: CheckCircle2, color: "success" },
  { key: "vehiclesInMaintenance", title: "Vehicles in Maintenance", icon: Wrench, color: "warning" },
  { key: "activeTrips", title: "Active Trips", icon: Route, color: "primary" },
  { key: "pendingTrips", title: "Pending Trips", icon: Clock, color: "warning" },
  { key: "driversOnDuty", title: "Drivers On Duty", icon: UserCheck, color: "success" },
  { key: "fleetUtilization", title: "Fleet Utilization", icon: Gauge, color: "danger", suffix: "%" },
];

const iconStyles = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

const STATUS_COLORS = {
  Available: "#22c55e",
  "On Trip": "#2563eb",
  "In Shop": "#f59e0b",
  Retired: "#94a3b8",
};

function KpiCard({ def, value }) {
  const Icon = def.icon;
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-surface px-5 py-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <p className="text-xs font-medium text-text-secondary">{def.title}</p>
        <h2 className="mt-1 text-2xl font-bold text-text-primary">
          {value ?? "–"}
          {def.suffix || ""}
        </h2>
      </div>
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconStyles[def.color]}`}>
        <Icon size={19} />
      </div>
    </div>
  );
}

function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [filterOptions, setFilterOptions] = useState({ types: [], regions: [] });
  const [type, setType] = useState("");
  const [region, setRegion] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/filters").then(setFilterOptions).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([
      api.get("/dashboard/kpis", { type, region }),
      api.get("/vehicles", { type, region }),
      api.get("/trips"),
      api.get("/maintenance", { status: "Active" }),
    ])
      .then(([kpiData, vehicleData, tripData, maintenanceData]) => {
        if (cancelled) return;
        setKpis(kpiData);
        setVehicles(vehicleData);
        setTrips(tripData.slice(0, 5));
        setMaintenance(maintenanceData.slice(0, 5));
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [type, region]);

  const statusBreakdown = useMemo(() => {
    const counts = {};
    for (const v of vehicles) {
      counts[v.status] = (counts[v.status] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] || "#cbd5e1",
    }));
  }, [vehicles]);

  return (
    <main className="min-h-screen bg-background px-6 py-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Operations Dashboard</h1>
          <p className="mt-0.5 text-xs text-text-secondary">
            Real-time fleet and transport operations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-10 rounded-xl border border-border/70 bg-surface px-3 text-xs font-medium text-text-primary"
          >
            <option value="">All Types</option>
            {filterOptions.types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-10 rounded-xl border border-border/70 bg-surface px-3 text-xs font-medium text-text-primary"
          >
            <option value="">All Regions</option>
            {filterOptions.regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <section className="grid grid-cols-4 gap-4">
        {KPI_DEFS.map((def) => (
          <KpiCard key={def.key} def={def} value={kpis?.[def.key]} />
        ))}
      </section>

      <section className="mt-4 grid grid-cols-12 gap-4">
        <div className="col-span-8 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">Recent Trips</h2>
              <p className="text-xs text-text-secondary">Latest dispatches and completions</p>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-text-secondary">Loading trips...</p>
          ) : trips.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-secondary">No trips yet.</p>
          ) : (
            <div className="divide-y divide-border/50">
              {trips.map((trip) => (
                <div key={trip.id} className="flex items-center gap-3 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Truck size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-text-primary">
                        {trip.vehicle_reg_no} · {trip.driver_name}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                          trip.status === "Dispatched"
                            ? "bg-primary/10 text-primary"
                            : trip.status === "Completed"
                            ? "bg-success/10 text-success"
                            : trip.status === "Cancelled"
                            ? "bg-danger/10 text-danger"
                            : "bg-warning/10 text-warning"
                        }`}
                      >
                        {trip.status}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-text-primary">
                      <MapPin size={11} /> {trip.source} → {trip.destination}
                    </p>
                    <p className="mt-1 text-[10px] text-text-secondary">
                      Cargo: {trip.cargo_weight} kg · Planned: {trip.planned_distance} km
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-4 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-base font-bold text-text-primary">Fleet Status</h2>
          <p className="text-xs text-text-secondary">Vehicles by current status</p>

          {statusBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-secondary">No vehicle data.</p>
          ) : (
            <>
              <div className="relative h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusBreakdown} dataKey="value" innerRadius={45} outerRadius={62} paddingAngle={3}>
                      {statusBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-text-primary">
                    {kpis?.fleetUtilization ?? 0}%
                  </span>
                  <span className="text-[9px] text-text-secondary">Utilized</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {statusBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span style={{ backgroundColor: item.color }} className="h-2 w-2 rounded-full" />
                    <span className="text-[10px] text-text-secondary">
                      {item.name} ({item.value})
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="mt-4 grid grid-cols-12 gap-4">
        <div className="col-span-12 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-base font-bold text-text-primary">Active Maintenance</h2>
          <p className="text-xs text-text-secondary">Vehicles currently in the shop</p>

          {maintenance.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-secondary">
              No active maintenance records.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-4">
              {maintenance.map((item) => (
                <div key={item.id} className="rounded-xl border border-border/50 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold text-text-primary">
                      {item.vehicle_reg_no}
                    </p>
                    <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[9px] font-semibold text-warning">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-text-secondary">{item.maintenance_type}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
