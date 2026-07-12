import { useState, useEffect, useMemo } from "react";
import { Plus, X, Check, Wrench } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const MAINTENANCE_TYPES = ["Oil Change", "Brake Inspection", "Tyre Rotation", "Engine Service", "Electrical", "Other"];
const STATUS_FILTERS = ["All", "Active", "Closed"];

function CreateMaintenanceModal({ onClose, onCreated }) {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ vehicleId: "", maintenanceType: "Oil Change", description: "", cost: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Any non-Retired vehicle can be sent to maintenance (Available or already In Shop/On Trip is blocked server-side)
    api.get("/vehicles").then((rows) => setVehicles(rows.filter((v) => v.status !== "Retired" && v.status !== "On Trip"))).catch(() => {});
  }, []);

  const setField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.vehicleId) next.vehicleId = "Select a vehicle.";
    if (!form.maintenanceType) next.maintenanceType = "Select a maintenance type.";
    if (form.cost && (isNaN(Number(form.cost)) || Number(form.cost) < 0)) next.cost = "Enter a valid cost.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setIsSaving(true);
    try {
      const record = await api.post("/maintenance", {
        vehicleId: Number(form.vehicleId),
        maintenanceType: form.maintenanceType,
        description: form.description.trim() || null,
        cost: Number(form.cost || 0),
      });
      onCreated(record);
    } catch (err) {
      setServerError(err.message || "Failed to create maintenance record.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">New Maintenance Record</h3>
            <p className="text-sm text-slate-500">Vehicle status will switch to "In Shop" automatically</p>
          </div>
          <button type="button" onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {serverError && <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{serverError}</div>}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Vehicle</label>
            <select
              value={form.vehicleId}
              onChange={(e) => setField("vehicleId", e.target.value)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 ${
                errors.vehicleId ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
              }`}
            >
              <option value="">Select a vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.reg_no} — {v.name} ({v.status})
                </option>
              ))}
            </select>
            {errors.vehicleId && <p className="mt-1 text-xs text-red-600">{errors.vehicleId}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Maintenance Type</label>
            <select
              value={form.maintenanceType}
              onChange={(e) => setField("maintenanceType", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {MAINTENANCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Estimated Cost (₹)</label>
            <input
              value={form.cost}
              onChange={(e) => setField("cost", e.target.value)}
              inputMode="decimal"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                errors.cost ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
              }`}
            />
            {errors.cost && <p className="mt-1 text-xs text-red-600">{errors.cost}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
            >
              {isSaving ? "Saving..." : "Create Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Maintenance() {
  const { user } = useAuth();
  const canManage = user?.role === "fleet_manager";

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState(null);

  const load = () => {
    setLoading(true);
    setLoadError("");
    api
      .get("/maintenance")
      .then(setRecords)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const filtered = useMemo(() => {
    if (statusFilter === "All") return records;
    return records.filter((r) => r.status === statusFilter);
  }, [records, statusFilter]);

  const handleClose = async (record) => {
    try {
      const updated = await api.post(`/maintenance/${record.id}/close`, {});
      setRecords((prev) => prev.map((r) => (r.id === record.id ? updated : r)));
      showToast(`Maintenance on ${record.vehicle_reg_no} closed. Vehicle is Available again.`);
    } catch (err) {
      showToast(err.message || "Failed to close maintenance record.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-8 py-8">
      {toast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-green-600 text-white px-4 py-3 text-sm font-medium shadow-lg">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Maintenance</h1>
          <p className="text-slate-500 mt-1">Track service records and vehicle downtime</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Record
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-lg px-4 py-2 text-sm font-medium border ${
              statusFilter === s ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-6 py-3 font-semibold">Vehicle</th>
                <th className="px-6 py-3 font-semibold">Type</th>
                <th className="px-6 py-3 font-semibold">Description</th>
                <th className="px-6 py-3 font-semibold">Cost</th>
                <th className="px-6 py-3 font-semibold">Opened</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    Loading records...
                  </td>
                </tr>
              )}
              {!loading && loadError && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-red-500">
                    {loadError}
                  </td>
                </tr>
              )}
              {!loading &&
                !loadError &&
                filtered.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{r.vehicle_reg_no}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Wrench className="h-3.5 w-3.5 text-amber-500" /> {r.maintenance_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{r.description || "—"}</td>
                    <td className="px-6 py-4 text-slate-600">₹{Number(r.cost).toLocaleString("en-IN")}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          r.status === "Active" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canManage && r.status === "Active" && (
                        <button
                          onClick={() => handleClose(r)}
                          className="rounded-lg bg-green-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                        >
                          Close
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              {!loading && !loadError && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No maintenance records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <CreateMaintenanceModal
          onClose={() => setShowCreate(false)}
          onCreated={(record) => {
            setRecords((prev) => [record, ...prev]);
            setShowCreate(false);
            showToast(`Maintenance record created for ${record.vehicle_reg_no}.`);
          }}
        />
      )}
    </div>
  );
}
