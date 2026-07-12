import {
  Bell,
  CalendarDays,
  Truck,
  Route,
  Package,
  Wrench,
  ArrowUpRight,
  ArrowDownRight,
  MapPin,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import FleetOverviewMap from "../components/FleetOverviewMap";

const metrics = [
  {
    title: "Total Vehicles",
    value: 142,
    trend: "12 this week",
    icon: Truck,
    color: "primary",
  },
  {
    title: "Active Trips",
    value: 98,
    trend: "18% vs last week",
    icon: Route,
    color: "success",
  },
  {
    title: "Tons in Transit",
    value: "3,254",
    trend: "14% vs last week",
    icon: Package,
    color: "warning",
  },
  {
    title: "Maintenance Due",
    value: 7,
    trend: "2 vs last week",
    icon: Wrench,
    color: "danger",
    negative: true,
  },
];

const tripData = [
  { day: "Mon", trips: 62 },
  { day: "Tue", trips: 76 },
  { day: "Wed", trips: 69 },
  { day: "Thu", trips: 88 },
  { day: "Fri", trips: 98 },
  { day: "Sat", trips: 84 },
  { day: "Sun", trips: 91 },
];

const utilizationData = [
  { name: "In Transit", value: 68, color: "#2563EB" },
  { name: "Idle", value: 17, color: "#10B981" },
  { name: "Maintenance", value: 10, color: "#F59E0B" },
  { name: "Offline", value: 5, color: "#CBD5E1" },
];

const trips = [
  {
    vehicle: "MH12 AB 1234",
    route: "Mumbai → Pune",
    goods: "Steel Coils · 22 Ton",
    status: "In Transit",
    eta: "02:45 PM",
  },
  {
    vehicle: "GJ05 CD 5678",
    route: "Ahmedabad → Vadodara",
    goods: "Machinery · 18 Ton",
    status: "Delayed",
    eta: "05:20 PM",
  },
  {
    vehicle: "KA01 EF 9012",
    route: "Bangalore → Hyderabad",
    goods: "Electronics · 15 Ton",
    status: "In Transit",
    eta: "11:30 PM",
  },
];

const maintenance = [
  {
    vehicle: "MH12 AB 1234",
    task: "Oil Change",
    status: "Overdue",
  },
  {
    vehicle: "GJ05 CD 5678",
    task: "Brake Inspection",
    status: "In 2 Days",
  },
  {
    vehicle: "KA01 EF 9012",
    task: "Tyre Rotation",
    status: "In 5 Days",
  },
];

const iconStyles = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

function MetricCard({ metric }) {
  const Icon = metric.icon;

  return (
    <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-surface px-5 py-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <p className="text-xs font-medium text-text-secondary">
          {metric.title}
        </p>

        <h2 className="mt-1 text-2xl font-bold text-text-primary">
          {metric.value}
        </h2>

        <div
          className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${
            metric.negative ? "text-danger" : "text-success"
          }`}
        >
          {metric.negative ? (
            <ArrowDownRight size={13} />
          ) : (
            <ArrowUpRight size={13} />
          )}

          {metric.trend}
        </div>
      </div>

      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          iconStyles[metric.color]
        }`}
      >
        <Icon size={19} />
      </div>
    </div>
  );
}

function Dashboard() {
  return (
    <main className="min-h-screen bg-background px-6 py-5">
      {/* TOP BAR */}

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">
            Operations Dashboard
          </h1>

          <p className="mt-0.5 text-xs text-text-secondary">
            Real-time fleet and transport operations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border/70 bg-surface text-text-secondary transition hover:bg-background">
            <Bell size={18} />

            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-danger" />
          </button>

          <button className="flex h-10 items-center gap-2 rounded-xl border border-border/70 bg-surface px-3 text-xs font-medium text-text-primary">
            <CalendarDays size={16} className="text-primary" />
            12 July 2026
          </button>
        </div>
      </div>

      {/* METRICS */}

      <section className="grid grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} metric={metric} />
        ))}
      </section>

      {/* MAIN */}

      <section className="mt-4 grid grid-cols-12 gap-4">
        {/* FLEET MAP */}

        <div className="col-span-8 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                Live Fleet Overview
              </h2>

              <p className="text-xs text-text-secondary">
                Real-time vehicle positions
              </p>
            </div>

            <button className="text-xs font-semibold text-primary">
              View All Vehicles →
            </button>
          </div>

          <div className="relative h-[290px] overflow-hidden rounded-xl bg-primary/5">
          <FleetOverviewMap/>
            {/* <div className="absolute inset-0 opacity-30">
              <div className="absolute left-[20%] top-[35%] h-px w-[55%] rotate-12 bg-primary" />
              <div className="absolute left-[30%] top-[55%] h-px w-[45%] -rotate-12 bg-primary" />
            </div>

            {[
              ["22%", "35%"],
              ["43%", "55%"],
              ["58%", "32%"],
              ["70%", "65%"],
            ].map(([left, top], index) => (
              <div
                key={index}
                style={{ left, top }}
                className="absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-lg"
              >
                <Truck size={14} />
              </div>
            ))}

            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 text-xs font-medium text-text-primary shadow-md backdrop-blur">
              <MapPin size={15} className="text-primary" />
              Live GPS Tracking
            </div>

            <div className="absolute right-4 top-4 w-40 rounded-xl border border-white/70 bg-white/90 p-3 shadow-lg backdrop-blur">
              {[
                ["On Route", "98", "bg-success"],
                ["Delayed", "21", "bg-warning"],
                ["Idle", "15", "bg-primary"],
                ["Offline", "08", "bg-text-secondary"],
              ].map(([label, value, color]) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${color}`} />

                    <span className="text-[11px] text-text-secondary">
                      {label}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-text-primary">
                    {value}
                  </span>
                </div>
              ))}
            </div> */}
          </div>
        </div>

        {/* RECENT TRIPS */}

        <div className="col-span-4 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                Recent Trips
              </h2>

              <p className="text-xs text-text-secondary">
                Latest fleet movements
              </p>
            </div>

            <button className="text-xs font-semibold text-primary">
              View All
            </button>
          </div>

          <div className="mt-2 divide-y divide-border/50">
            {trips.map((trip) => (
              <div key={trip.vehicle} className="py-3">
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Truck size={16} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-text-primary">
                        {trip.vehicle}
                      </p>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                          trip.status === "Delayed"
                            ? "bg-warning/10 text-warning"
                            : "bg-success/10 text-success"
                        }`}
                      >
                        {trip.status}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-text-primary">
                      {trip.route}
                    </p>

                    <div className="mt-1 flex items-center justify-between">
                      <p className="truncate text-[10px] text-text-secondary">
                        {trip.goods}
                      </p>

                      <p className="text-[10px] font-medium text-text-secondary">
                        ETA {trip.eta}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ANALYTICS */}

      <section className="mt-4 grid grid-cols-12 gap-4">
        {/* TRIP CHART */}

        <div className="col-span-6 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <div className="mb-3">
            <h2 className="text-base font-bold text-text-primary">
              Trips Overview
            </h2>

            <p className="text-xs text-text-secondary">Weekly trip activity</p>
          </div>

          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={tripData}>
                <defs>
                  <linearGradient id="tripGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />

                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="trips"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#tripGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* UTILIZATION */}

        <div className="col-span-3 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-base font-bold text-text-primary">
            Fleet Utilization
          </h2>

          <p className="text-xs text-text-secondary">Current fleet status</p>

          <div className="relative h-[145px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={utilizationData}
                  dataKey="value"
                  innerRadius={45}
                  outerRadius={62}
                  paddingAngle={3}
                >
                  {utilizationData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-text-primary">68%</span>

              <span className="text-[9px] text-text-secondary">Utilized</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {utilizationData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: item.color }}
                  className="h-2 w-2 rounded-full"
                />

                <span className="text-[10px] text-text-secondary">
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* MAINTENANCE */}

        <div className="col-span-3 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                Maintenance
              </h2>

              <p className="text-xs text-text-secondary">Upcoming services</p>
            </div>

            <button className="text-[11px] font-semibold text-primary">
              View All
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {maintenance.map((item) => (
              <div key={item.vehicle}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-text-primary">
                    {item.vehicle}
                  </p>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                      item.status === "Overdue"
                        ? "bg-danger/10 text-danger"
                        : "bg-warning/10 text-warning"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mt-1 text-[10px] text-text-secondary">
                  {item.task}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
