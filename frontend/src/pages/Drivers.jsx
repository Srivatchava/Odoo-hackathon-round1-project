import { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Search,
  UserCheck,
  UserX,
  ShieldAlert,
  MoreVertical,
  X,
  Check,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = ["All Status", "Available", "On Trip", "Off Duty", "Suspended"];
const DRIVER_STATUSES = ["Available", "On Trip", "Off Duty", "Suspended"];
const LICENSE_CATEGORIES = ["LMV", "HMV", "HGMV", "Transport"];

const STATUS_STYLES = {
  Available: "bg-green-50 text-green-700",
  "On Trip": "bg-blue-50 text-blue-700",
  "Off Duty": "bg-slate-100 text-slate-600",
  Suspended: "bg-red-50 text-red-700",
};

function mapApiDriver(d) {
  return {
    id: d.id,
    name: d.name,
    licenseNumber: d.license_number,
    licenseCategory: d.license_category,
    licenseExpiry: d.license_expiry_date,
    contactNumber: d.contact_number,
    safetyScore: Number(d.safety_score),
    status: d.status,
  };
}

function isExpired(dateStr) {
  return new Date(dateStr) < new Date();
}
function isExpiringSoon(dateStr) {
  const days = (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= 30;
}

const EMPTY_FORM = {
  name: "",
  licenseNumber: "",
  licenseCategory: "LMV",
  licenseExpiry: "",
  contactNumber: "",
  safetyScore: "100",
  status: "Available",
};

function DriverModal({ onClose, onSave, initialDriver }) {
  const isEdit = Boolean(initialDriver);
  const [form, setForm] = useState(
    initialDriver
      ? {
          name: initialDriver.name,
          licenseNumber: initialDriver.licenseNumber,
          licenseCategory: initialDriver.licenseCategory,
          licenseExpiry: initialDriver.licenseExpiry,
          contactNumber: initialDriver.contactNumber,
          safetyScore: String(initialDriver.safetyScore),
          status: initialDriver.status,
        }
      : EMPTY_FORM
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const setField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required.";
    if (!form.licenseNumber.trim()) next.licenseNumber = "License number is required.";
    if (!form.licenseExpiry) next.licenseExpiry = "License expiry date is required.";
    if (!form.contactNumber.trim()) next.contactNumber = "Contact number is required.";
    if (form.safetyScore !== "" && (isNaN(Number(form.safetyScore)) || Number(form.safetyScore) < 0 || Number(form.safetyScore) > 100)) {
      next.safetyScore = "Safety score must be between 0 and 100.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      licenseNumber: form.licenseNumber.trim(),
      licenseCategory: form.licenseCategory,
      licenseExpiryDate: form.licenseExpiry,
      contactNumber: form.contactNumber.trim(),
      safetyScore: Number(form.safetyScore || 100),
      status: form.status,
    };

    setIsSaving(true);
    try {
      const saved = isEdit
        ? await api.put(`/drivers/${initialDriver.id}`, payload)
        : await api.post("/drivers", payload);
      onSave(saved, isEdit);
    } catch (err) {
      setServerError(err.message || "Failed to save driver.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{isEdit ? "Edit Driver" : "Add Driver"}</h3>
            <p className="text-sm text-slate-500">
              {isEdit ? "Update this driver's profile" : "Register a new driver"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 py-5 space-y-5">
          {serverError && (
            <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{serverError}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.name ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">License Number</label>
              <input
                value={form.licenseNumber}
                onChange={(e) => setField("licenseNumber", e.target.value)}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.licenseNumber ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.licenseNumber && <p className="mt-1 text-xs text-red-600">{errors.licenseNumber}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">License Category</label>
              <select
                value={form.licenseCategory}
                onChange={(e) => setField("licenseCategory", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {LICENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">License Expiry</label>
              <input
                type="date"
                value={form.licenseExpiry}
                onChange={(e) => setField("licenseExpiry", e.target.value)}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.licenseExpiry ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.licenseExpiry && <p className="mt-1 text-xs text-red-600">{errors.licenseExpiry}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Contact Number</label>
              <input
                value={form.contactNumber}
                onChange={(e) => setField("contactNumber", e.target.value)}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.contactNumber ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.contactNumber && <p className="mt-1 text-xs text-red-600">{errors.contactNumber}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Safety Score</label>
              <input
                value={form.safetyScore}
                onChange={(e) => setField("safetyScore", e.target.value)}
                inputMode="decimal"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.safetyScore ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.safetyScore && <p className="mt-1 text-xs text-red-600">{errors.safetyScore}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setField("status", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {DRIVER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 pb-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
            >
              {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Save Driver"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Drivers() {
  const { user } = useAuth();
  const canManage = user?.role === "fleet_manager" || user?.role === "safety_officer";

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [showModal, setShowModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [toast, setToast] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const load = () => {
    setLoading(true);
    setLoadError("");
    api
      .get("/drivers")
      .then((rows) => setDrivers(rows.map(mapApiDriver)))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const stats = useMemo(() => {
    const total = drivers.length;
    const byStatus = (s) => drivers.filter((d) => d.status === s).length;
    const expiring = drivers.filter((d) => isExpiringSoon(d.licenseExpiry) || isExpired(d.licenseExpiry)).length;
    return [
      { label: "Total Drivers", value: total, icon: UserCheck, color: "bg-blue-600" },
      { label: "Available", value: byStatus("Available"), icon: UserCheck, color: "bg-green-500" },
      { label: "Suspended / Off Duty", value: byStatus("Suspended") + byStatus("Off Duty"), icon: UserX, color: "bg-slate-400" },
      { label: "License Alerts", value: expiring, icon: ShieldAlert, color: "bg-amber-500" },
    ];
  }, [drivers]);

  const filtered = useMemo(() => {
    return drivers.filter((d) => {
      const matchesSearch =
        !search.trim() ||
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.licenseNumber.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All Status" || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [drivers, search, statusFilter]);

  const handleSave = (savedApiDriver, isEdit) => {
    const mapped = mapApiDriver(savedApiDriver);
    setDrivers((prev) => (isEdit ? prev.map((d) => (d.id === mapped.id ? mapped : d)) : [mapped, ...prev]));
    setShowModal(false);
    setEditingDriver(null);
    showToast(isEdit ? `${mapped.name} was updated.` : `${mapped.name} was added.`);
  };

  const handleStatusChange = async (driver, status) => {
    try {
      const saved = await api.put(`/drivers/${driver.id}`, { status });
      setDrivers((prev) => prev.map((d) => (d.id === driver.id ? mapApiDriver(saved) : d)));
      showToast(`${driver.name} is now ${status}.`);
    } catch (err) {
      showToast(err.message || "Failed to update driver status.");
    }
    setOpenMenuId(null);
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
          <h1 className="text-3xl font-bold text-slate-900">Driver Management</h1>
          <p className="text-slate-500 mt-1">Track driver profiles, licenses and compliance</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setEditingDriver(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Add Driver
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className={`h-11 w-11 rounded-xl ${color} flex items-center justify-center mb-4`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div className="text-sm text-slate-500">{label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or license number..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-6 py-3 font-semibold">Name</th>
                <th className="px-6 py-3 font-semibold">License No.</th>
                <th className="px-6 py-3 font-semibold">Category</th>
                <th className="px-6 py-3 font-semibold">License Expiry</th>
                <th className="px-6 py-3 font-semibold">Contact</th>
                <th className="px-6 py-3 font-semibold">Safety Score</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    Loading drivers...
                  </td>
                </tr>
              )}
              {!loading && loadError && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-red-500">
                    {loadError}
                  </td>
                </tr>
              )}
              {!loading &&
                !loadError &&
                filtered.map((d) => {
                  const expired = isExpired(d.licenseExpiry);
                  const expiringSoon = !expired && isExpiringSoon(d.licenseExpiry);
                  return (
                    <tr key={d.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">{d.name}</td>
                      <td className="px-6 py-4 text-slate-600">{d.licenseNumber}</td>
                      <td className="px-6 py-4 text-slate-600">{d.licenseCategory}</td>
                      <td className="px-6 py-4">
                        <span className={expired ? "text-red-600 font-medium" : expiringSoon ? "text-amber-600 font-medium" : "text-slate-600"}>
                          {d.licenseExpiry}
                        </span>
                        {expired && <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">Expired</span>}
                        {expiringSoon && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600">Expiring soon</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{d.contactNumber}</td>
                      <td className="px-6 py-4 text-slate-600">{d.safetyScore}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[d.status]}`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === d.id ? null : d.id)}
                            className="text-slate-400 hover:text-slate-600 p-1"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          {openMenuId === d.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                              <div className="absolute right-0 mt-1 w-44 rounded-lg border border-slate-200 bg-white shadow-lg py-1 z-20 text-left">
                                {canManage && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingDriver(d);
                                        setShowModal(true);
                                        setOpenMenuId(null);
                                      }}
                                      className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                    >
                                      Edit Driver
                                    </button>
                                    {d.status !== "Suspended" ? (
                                      <button
                                        type="button"
                                        onClick={() => handleStatusChange(d, "Suspended")}
                                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                      >
                                        Suspend Driver
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => handleStatusChange(d, "Available")}
                                        className="w-full text-left px-3 py-2 text-sm text-green-700 hover:bg-green-50"
                                      >
                                        Reinstate Driver
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              {!loading && !loadError && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    No drivers match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <DriverModal
          onClose={() => {
            setShowModal(false);
            setEditingDriver(null);
          }}
          onSave={handleSave}
          initialDriver={editingDriver}
        />
      )}
    </div>
  );
}
