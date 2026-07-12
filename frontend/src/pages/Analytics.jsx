import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  ChevronDown,
  CircleAlert,
  Download,
  Fuel,
  IndianRupee,
  Lightbulb,
  Map,
  Route,
  Sparkles,
  Truck,
  Wrench,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useState } from "react";
import GenerateReportModal from "../components/common/GenerateReportModal";

const iconColors = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
};

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #E2E8F0",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  fontSize: "12px",
};

function SummaryCard({ metric }) {
  const Icon = metric.icon;

  return (
    <div className="rounded-2xl border border-border/50 bg-surface px-4 py-3.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-text-secondary">
            {metric.title}
          </p>

          <h2 className="mt-1 text-xl font-bold text-text-primary">
            {metric.value}
          </h2>
        </div>

        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            iconColors[metric.color]
          }`}
        >
          <Icon size={17} />
        </div>
      </div>

      <div
        className={`mt-2 flex items-center gap-1 text-[10px] font-semibold ${
          metric.positive ? "text-success" : "text-danger"
        }`}
      >
        {metric.positive ? (
          <ArrowUpRight size={12} />
        ) : (
          <ArrowDownRight size={12} />
        )}

        {metric.change}

        <span className="font-normal text-text-secondary">
          vs previous period
        </span>
      </div>
    </div>
  );
}

function FilterButton({ children }) {
  return (
    <button className="flex h-9 items-center gap-2 rounded-xl border border-border/70 bg-surface px-3 text-[11px] font-medium text-text-primary transition hover:bg-background">
      {children}
      <ChevronDown size={14} className="text-text-secondary" />
    </button>
  );
}

const utilizationColors = {
  "On Trip": "#2563EB",
  Available: "#22C55E",
  Maintenance: "#F59E0B",
  Idle: "#8B5CF6",
  Offline: "#CBD5E1",
};

const expenseColors = [
  "#2563EB",
  "#F59E0B",
  "#10B981",
  "#8B5CF6",
  "#CBD5E1",
  "#EF4444",
  "#06B6D4",
  "#F97316",
];

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

function buildInsights(analytics) {
  const insights = [];

  const fuelVehicles = analytics.fuelEfficiency.vehicles;

  if (fuelVehicles.length) {
    const lowest = [...fuelVehicles].sort((a, b) => a.mileage - b.mileage)[0];

    insights.push({
      type: "warning",
      icon: CircleAlert,
      title: "Low fuel efficiency detected",
      description: `${lowest.vehicle} recorded ${lowest.mileage} KM/L, the lowest efficiency in the analyzed fleet.`,
      action: "Inspect fuel system and engine performance.",
    });
  }

  if (analytics.summary.fleetUtilization >= 60) {
    insights.push({
      type: "success",
      icon: ArrowUpRight,
      title: "Healthy fleet utilization",
      description: `Current fleet utilization is ${analytics.summary.fleetUtilization}%.`,
      action: "Maintain the current vehicle allocation strategy.",
    });
  } else {
    insights.push({
      type: "warning",
      icon: Truck,
      title: "Low fleet utilization",
      description: `Only ${analytics.summary.fleetUtilization}% of the fleet is currently utilized.`,
      action: "Review dispatch planning and idle vehicle allocation.",
    });
  }

  const delayedTrips = analytics.tripPerformance.reduce(
    (sum, item) => sum + item.delayed,
    0,
  );

  if (delayedTrips > 0) {
    insights.push({
      type: "warning",
      icon: CircleAlert,
      title: "Trip delays require attention",
      description: `${delayedTrips} delayed trips were recorded in the selected period.`,
      action: "Review route and scheduling patterns.",
    });
  }

  return insights;
}

function Analytics() {
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/analytics?days=${days}`,
      );

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const result = await response.json();

      setAnalytics(result.data);
    } catch (error) {
      console.error("Analytics error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (config) => {
    const response = await fetch(
      "http://localhost:5000/api/analytics/generate-report",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to generate report");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `transitops-report-${Date.now()}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-sm font-medium text-text-secondary">
          Loading analytics...
        </div>
      </main>
    );
  }

  if (!analytics) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-danger">Failed to load analytics</p>
      </main>
    );
  }

  const {
    summary,
    tripPerformance,
    fleetUtilization,
    expenseTrend,
    expenseBreakdown,
    fuelEfficiency,
    vehiclePerformance,
  } = analytics;

  const summaryMetrics = [
    {
      title: "Total Trips",
      value: summary.totalTrips.toLocaleString("en-IN"),
      icon: Route,
      color: "primary",
    },
    {
      title: "Total Distance",
      value: `${summary.totalDistance.toLocaleString("en-IN")} km`,
      icon: Map,
      color: "success",
    },
    {
      title: "Fleet Utilization",
      value: `${summary.fleetUtilization}%`,
      icon: Activity,
      color: "primary",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(summary.totalExpenses),
      icon: IndianRupee,
      color: "warning",
    },
    {
      title: "Cost / KM",
      value: formatCurrency(summary.costPerKm),
      icon: Truck,
      color: "success",
    },
  ];

  const utilizationData = fleetUtilization.map((item) => ({
    ...item,
    color: utilizationColors[item.name] || "#CBD5E1",
  }));

  const expenseBreakdownData = expenseBreakdown.map((item, index) => ({
    ...item,
    color: expenseColors[index % expenseColors.length],
  }));

  const fuelMetrics = [
    {
      title: "Average Mileage",
      value: `${fuelEfficiency.averageMileage} KM/L`,
      icon: Activity,
    },
    {
      title: "Fuel Consumed",
      value: `${Math.round(fuelEfficiency.totalFuelConsumed).toLocaleString(
        "en-IN",
      )} L`,
      icon: Fuel,
    },
    {
      title: "Total Fuel Cost",
      value: formatCurrency(fuelEfficiency.totalFuelCost),
      icon: IndianRupee,
    },
  ];

  const vehicleFuelData = fuelEfficiency.vehicles;

  const insights = buildInsights(analytics);

  return (
    <main className="min-h-screen bg-background px-6 py-5">
      {/* HEADER */}

      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">
            Analytics & Reports
          </h1>

          <p className="mt-0.5 text-xs text-text-secondary">
            Operational, financial and fleet performance intelligence
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="h-9 rounded-xl border border-border/70 bg-surface px-3 text-[11px] font-medium text-text-primary outline-none"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={365}>Last 1 Year</option>
          </select>
          <FilterButton>All Vehicles</FilterButton>
          <FilterButton>All Drivers</FilterButton>

          <button
            onClick={() => setReportModalOpen(true)}
            className="ml-1 flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-4 text-[11px] font-semibold text-white shadow-md shadow-primary/20 transition hover:scale-[1.02]"
          >
            <Download size={15} />
            Generate Report
          </button>
        </div>
      </header>

      {/* SUMMARY */}

      <section className="grid grid-cols-5 gap-3">
        {summaryMetrics.map((metric) => (
          <SummaryCard key={metric.title} metric={metric} />
        ))}
      </section>

      {/* OPERATIONS */}

      <section className="mt-4 grid grid-cols-12 gap-4">
        <div className="col-span-8 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <div>
            <h2 className="text-sm font-bold text-text-primary">
              Trip Performance
            </h2>

            <p className="mt-0.5 text-[11px] text-text-secondary">
              Completed and delayed trips across the selected period
            </p>
          </div>

          <div className="mt-3 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tripPerformance}>
                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="key"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748B" }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748B" }}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Legend
                  iconType="circle"
                  iconSize={7}
                  wrapperStyle={{ fontSize: "10px" }}
                />

                <Line
                  type="monotone"
                  dataKey="completed"
                  name="Completed Trips"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                />

                <Line
                  type="monotone"
                  dataKey="delayed"
                  name="Delayed Trips"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-4 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-bold text-text-primary">
            Fleet Utilization
          </h2>

          <p className="mt-0.5 text-[11px] text-text-secondary">
            Current vehicle distribution
          </p>

          <div className="relative h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={utilizationData}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {utilizationData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>

                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-text-primary">
                78.4%
              </span>

              <span className="text-[10px] text-text-secondary">Utilized</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {utilizationData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{ backgroundColor: item.color }}
                    className="h-2 w-2 rounded-full"
                  />

                  <span className="text-[10px] text-text-secondary">
                    {item.name}
                  </span>
                </div>

                <span className="text-[10px] font-semibold text-text-primary">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINANCIAL ANALYTICS */}

      <section className="mt-4 grid grid-cols-12 gap-4">
        <div className="col-span-8 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-bold text-text-primary">Expense Trend</h2>

          <p className="mt-0.5 text-[11px] text-text-secondary">
            Monthly operating expenses in lakhs
          </p>

          <div className="mt-3 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={expenseTrend}>
                <defs>
                  <linearGradient
                    id="expenseGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />

                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748B" }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748B" }}
                  tickFormatter={(value) => `₹${value}L`}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`₹${value}L`, "Expenses"]}
                />

                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#expenseGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-4 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-bold text-text-primary">
            Expense Breakdown
          </h2>

          <p className="mt-0.5 text-[11px] text-text-secondary">
            Distribution by expense category
          </p>

          <div className="h-[155px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseBreakdownData}
                  dataKey="value"
                  innerRadius={42}
                  outerRadius={62}
                  paddingAngle={3}
                >
                  {expenseBreakdownData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>

                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {expenseBreakdownData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{ backgroundColor: item.color }}
                    className="h-2 w-2 rounded-full"
                  />

                  <span className="text-[10px] text-text-secondary">
                    {item.name}
                  </span>
                </div>

                <span className="text-[10px] font-semibold text-text-primary">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FUEL ANALYTICS */}

      <section className="mt-4 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-text-primary">
              Fuel Efficiency Analytics
            </h2>

            <p className="mt-0.5 text-[11px] text-text-secondary">
              Fuel consumption and vehicle efficiency analysis
            </p>
          </div>

          <button className="text-[11px] font-semibold text-primary">
            View Detailed Analysis →
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {fuelMetrics.map(({ title, value, icon: Icon }) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-xl bg-background px-4 py-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon size={17} />
              </div>

              <div>
                <p className="text-[10px] text-text-secondary">{title}</p>

                <p className="mt-0.5 text-sm font-bold text-text-primary">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-border/50">
          <table className="w-full">
            <thead className="bg-background">
              <tr>
                {[
                  "Vehicle",
                  "Mileage",
                  "Fuel Cost",
                  "Efficiency Trend",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-3 text-left text-[10px] font-semibold text-text-secondary"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-border/50">
              {vehicleFuelData.map((vehicle) => (
                <tr
                  key={vehicle.vehicle}
                  className="transition hover:bg-background/70"
                >
                  <td className="px-4 py-3 text-[11px] font-semibold text-text-primary">
                    {vehicle.vehicle}
                  </td>

                  <td className="px-4 py-3">
                    <span className="text-[10px] font-semibold text-text-secondary">
                      {vehicle.mileage} KM/L
                    </span>
                  </td>

                  <td className="px-4 py-3 text-[11px] text-text-primary">
                    {formatCurrency(vehicle.fuelCost)}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`flex items-center gap-1 text-[10px] font-semibold ${
                        vehicle.positive ? "text-success" : "text-danger"
                      }`}
                    >
                      {vehicle.positive ? (
                        <ArrowUpRight size={12} />
                      ) : (
                        <ArrowDownRight size={12} />
                      )}

                      {vehicle.trend}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                        vehicle.positive
                          ? "bg-success/10 text-success"
                          : "bg-danger/10 text-danger"
                      }`}
                    >
                      {vehicle.positive ? "Efficient" : "Needs Attention"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* PERFORMANCE */}

      <section className="mt-4 grid grid-cols-12 gap-4">
        <div className="col-span-7 rounded-2xl border border-border/50 bg-surface p-5 shadow-sm">
          <h2 className="text-sm font-bold text-text-primary">
            Vehicle Performance Ranking
          </h2>

          <p className="mt-0.5 text-[11px] text-text-secondary">
            Composite score based on utilization, efficiency and reliability
          </p>

          <div className="mt-4 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={vehiclePerformance}
                layout="vertical"
                margin={{ left: 20 }}
              >
                <CartesianGrid
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748B" }}
                />

                <YAxis
                  type="category"
                  dataKey="vehicle"
                  width={100}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748B" }}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Bar
                  dataKey="score"
                  name="Performance Score"
                  fill="#2563EB"
                  radius={[0, 8, 8, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI INSIGHTS */}

        <div className="col-span-5 overflow-hidden rounded-2xl border border-primary/20 bg-surface shadow-sm">
          <div className="flex items-center gap-3 border-b border-primary/10 bg-primary/5 px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <BrainCircuit size={18} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-text-primary">
                  AI Operational Insights
                </h2>

                <Sparkles size={13} className="text-primary" />
              </div>

              <p className="text-[10px] text-text-secondary">
                Automated analysis of fleet performance
              </p>
            </div>
          </div>

          <div className="divide-y divide-border/50 px-5">
            {insights.map((insight) => {
              const Icon = insight.icon;

              return (
                <div key={insight.title} className="py-4">
                  <div className="flex gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        insight.type === "success"
                          ? "bg-success/10 text-success"
                          : "bg-warning/10 text-warning"
                      }`}
                    >
                      <Icon size={15} />
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold text-text-primary">
                        {insight.title}
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-text-secondary">
                        {insight.description}
                      </p>

                      <div className="mt-2 flex items-start gap-1.5">
                        <Lightbulb
                          size={12}
                          className="mt-0.5 shrink-0 text-primary"
                        />

                        <p className="text-[10px] font-medium text-primary">
                          {insight.action}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <GenerateReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onGenerate={handleGenerateReport}
      />
    </main>
  );
}

export default Analytics;
