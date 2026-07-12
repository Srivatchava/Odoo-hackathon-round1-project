import { useEffect, useState } from "react";
import { Download, Gauge, Fuel, Wallet, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../lib/api";

export default function Analytics() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/analytics/report")
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleExportSecure = async () => {
    try {
      const token = api.getToken();
      const res = await fetch(`${api.baseUrl}/analytics/export.csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to export CSV.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "transitops_report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || "Failed to export CSV.");
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-50 px-8 py-8 text-slate-400">Loading analytics...</div>;
  }
  if (error) {
    return <div className="min-h-screen bg-slate-50 px-8 py-8 text-red-500">{error}</div>;
  }

  const vehicles = report?.vehicles || [];
  const fuelEfficiencyData = vehicles.map((v) => ({ name: v.regNo, value: v.fuelEfficiency }));
  const operationalCostData = vehicles.map((v) => ({ name: v.regNo, value: v.operationalCost }));
  const roiData = vehicles.map((v) => ({ name: v.regNo, value: Number((v.roi * 100).toFixed(2)) }));

  return (
    <div className="min-h-screen bg-slate-50 px-8 py-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports &amp; Analytics</h1>
          <p className="text-slate-500 mt-1">Fuel efficiency, utilization, cost and ROI by vehicle</p>
        </div>
        <button
          onClick={handleExportSecure}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="h-11 w-11 rounded-xl bg-blue-600 flex items-center justify-center mb-4">
            <Gauge className="h-5 w-5 text-white" />
          </div>
          <div className="text-sm text-slate-500">Fleet Utilization</div>
          <div className="text-2xl font-bold text-slate-900 mt-0.5">{report?.fleetUtilization ?? 0}%</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="h-11 w-11 rounded-xl bg-green-500 flex items-center justify-center mb-4">
            <Fuel className="h-5 w-5 text-white" />
          </div>
          <div className="text-sm text-slate-500">Avg Fuel Efficiency</div>
          <div className="text-2xl font-bold text-slate-900 mt-0.5">
            {vehicles.length
              ? (vehicles.reduce((sum, v) => sum + v.fuelEfficiency, 0) / vehicles.length).toFixed(2)
              : "0.00"}{" "}
            km/L
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="h-11 w-11 rounded-xl bg-amber-500 flex items-center justify-center mb-4">
            <Wallet className="h-5 w-5 text-white" />
          </div>
          <div className="text-sm text-slate-500">Total Operational Cost</div>
          <div className="text-2xl font-bold text-slate-900 mt-0.5">
            ₹{vehicles.reduce((sum, v) => sum + v.operationalCost, 0).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="h-11 w-11 rounded-xl bg-purple-600 flex items-center justify-center mb-4">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div className="text-sm text-slate-500">Total Revenue</div>
          <div className="text-2xl font-bold text-slate-900 mt-0.5">
            ₹{vehicles.reduce((sum, v) => sum + v.revenue, 0).toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900 mb-1">Fuel Efficiency (km/L)</h2>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fuelEfficiencyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900 mb-1">Operational Cost (₹)</h2>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={operationalCostData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900 mb-1">ROI (%)</h2>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roiData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-6 py-3 font-semibold">Vehicle</th>
              <th className="px-6 py-3 font-semibold">Distance</th>
              <th className="px-6 py-3 font-semibold">Fuel (L)</th>
              <th className="px-6 py-3 font-semibold">Fuel Efficiency</th>
              <th className="px-6 py-3 font-semibold">Operational Cost</th>
              <th className="px-6 py-3 font-semibold">Revenue</th>
              <th className="px-6 py-3 font-semibold">ROI</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.vehicleId} className="border-b border-slate-100 last:border-0">
                <td className="px-6 py-4 font-medium text-slate-900">{v.regNo}</td>
                <td className="px-6 py-4 text-slate-600">{v.totalDistance} km</td>
                <td className="px-6 py-4 text-slate-600">{v.fuelLiters} L</td>
                <td className="px-6 py-4 text-slate-600">{v.fuelEfficiency} km/L</td>
                <td className="px-6 py-4 text-slate-600">₹{v.operationalCost.toLocaleString("en-IN")}</td>
                <td className="px-6 py-4 text-slate-600">₹{v.revenue.toLocaleString("en-IN")}</td>
                <td className="px-6 py-4 text-slate-600">{(v.roi * 100).toFixed(2)}%</td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                  No vehicle data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
