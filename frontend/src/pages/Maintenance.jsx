import { useEffect, useState } from "react";

import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  Plus,
  Search,
  Trash2,
  Wrench,
  X,
} from "lucide-react";

const API = "http://localhost:5000/api";

const statusConfig = {
  COMPLETED: {
    color: "bg-success/10 text-success",
    icon: CheckCircle2,
    label: "Completed",
  },

  IN_PROGRESS: {
    color: "bg-primary/10 text-primary",
    icon: Clock,
    label: "In Progress",
  },

  SCHEDULED: {
    color: "bg-warning/10 text-warning",
    icon: Calendar,
    label: "Scheduled",
  },

  OVERDUE: {
    color: "bg-danger/10 text-danger",
    icon: AlertTriangle,
    label: "Overdue",
  },
};

const maintenanceTypes = [
  "OIL_CHANGE",
  "BRAKE_INSPECTION",
  "TYRE_ROTATION",
  "ENGINE_SERVICE",
  "GENERAL_SERVICE",
  "OTHER",
];

const formatType = (value) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function Maintenance() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchRecords();
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, status, type]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchRecords = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (search) params.set("search", search);
      if (status) params.set("status", status);
      if (type) params.set("type", type);

      const response = await fetch(`${API}/maintenance?${params.toString()}`);

      const result = await response.json();

      setRecords(result.data || []);
    } catch (error) {
      console.error("Maintenance error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    const response = await fetch(`${API}/maintenance/summary`);
    const result = await response.json();

    setSummary(result.data);
  };

  const refresh = async () => {
    await Promise.all([fetchRecords(), fetchSummary()]);
  };

  const handleComplete = async (id) => {
    await fetch(`${API}/maintenance/${id}/complete`, {
      method: "PATCH",
    });

    refresh();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this maintenance record?")) return;

    await fetch(`${API}/maintenance/${id}`, {
      method: "DELETE",
    });

    refresh();
  };

  return (
    <main className="min-h-screen bg-background px-6 py-5">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Maintenance</h1>

          <p className="mt-0.5 text-xs text-text-secondary">
            Track vehicle servicing, repairs and maintenance costs
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex h-9 hover:cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-4 text-[11px] font-semibold text-white shadow-md shadow-primary/20"
        >
          <Plus size={15} />
          Schedule Maintenance
        </button>
      </header>

      {summary && (
        <section className="grid grid-cols-5 gap-3">
          <StatCard
            title="Total Records"
            value={summary.totalRecords}
            icon={Wrench}
          />

          <StatCard
            title="Maintenance Cost"
            value={formatCurrency(summary.totalCost)}
            icon={IndianRupee}
          />

          <StatCard
            title="Completed"
            value={summary.completed}
            icon={CheckCircle2}
          />

          <StatCard title="Pending" value={summary.pending} icon={Clock} />

          <StatCard
            title="Overdue"
            value={summary.overdue}
            icon={AlertTriangle}
            danger={summary.overdue > 0}
          />
        </section>
      )}

      <section className="mt-4 rounded-2xl border border-border/50 bg-surface p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 flex-1 items-center gap-2 rounded-xl border border-border/70 px-3">
            <Search size={15} className="text-text-secondary" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vehicle, service provider or description..."
              className="w-full bg-transparent text-[11px] text-text-primary outline-none"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-9 rounded-xl border border-border/70 bg-surface px-3 text-[11px] outline-none"
          >
            <option value="">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="OVERDUE">Overdue</option>
          </select>

          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="h-9 rounded-xl border border-border/70 bg-surface px-3 text-[11px] outline-none"
          >
            <option value="">All Types</option>

            {maintenanceTypes.map((item) => (
              <option key={item} value={item}>
                {formatType(item)}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="mt-4 overflow-hidden rounded-2xl border border-border/50 bg-surface shadow-sm">
        <table className="w-full">
          <thead className="bg-background">
            <tr>
              {[
                "Vehicle",
                "Maintenance",
                "Scheduled Date",
                "Status",
                "Service Provider",
                "Cost",
                "Actions",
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
            {loading ? (
              <tr>
                <td
                  colSpan="7"
                  className="py-12 text-center text-xs text-text-secondary"
                >
                  Loading maintenance records...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="py-12 text-center text-xs text-text-secondary"
                >
                  No maintenance records found
                </td>
              </tr>
            ) : (
              records.map((record) => {
                const config =
                  statusConfig[record.status] || statusConfig.SCHEDULED;

                const StatusIcon = config.icon;

                return (
                  <tr
                    key={record.id}
                    className="transition hover:bg-background/70"
                  >
                    <td className="px-4 py-3">
                      <p className="text-[11px] font-semibold text-text-primary">
                        {record.vehicle.registrationNumber}
                      </p>

                      <p className="text-[9px] text-text-secondary">
                        {record.vehicle.manufacturer} {record.vehicle.model}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="text-[11px] font-medium text-text-primary">
                        {formatType(record.maintenanceType)}
                      </p>

                      <p className="max-w-[180px] truncate text-[9px] text-text-secondary">
                        {record.description}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-[11px] text-text-primary">
                      {formatDate(record.scheduledDate)}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-semibold ${config.color}`}
                      >
                        <StatusIcon size={11} />
                        {config.label}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-[11px] text-text-primary">
                      {record.serviceProvider || "—"}
                    </td>

                    <td className="px-4 py-3 text-[11px] font-semibold text-text-primary">
                      {formatCurrency(record.cost)}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDelete(record.id)}
                          title="Delete record"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-danger/10 text-danger transition hover:bg-danger/20"
                        >
                          <Trash2 size={14} />
                        </button>

                        {record.status !== "COMPLETED" && (
                          <button
                            onClick={() => handleComplete(record.id)}
                            title="Mark completed"
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-success/10 text-success transition hover:bg-success/20"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      <ScheduleMaintenanceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={refresh}
      />
    </main>
  );
}

function StatCard({ title, value, icon: Icon, danger }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-surface px-4 py-3.5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-medium text-text-secondary">{title}</p>

          <p
            className={`mt-1 text-xl font-bold ${
              danger ? "text-danger" : "text-text-primary"
            }`}
          >
            {value}
          </p>
        </div>

        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            danger ? "bg-danger/10 text-danger" : "bg-primary/10 text-primary"
          }`}
        >
          <Icon size={17} />
        </div>
      </div>
    </div>
  );
}

function ScheduleMaintenanceModal({ open, onClose, onCreated }) {
  const [vehicles, setVehicles] = useState([]);

  const [form, setForm] = useState({
    vehicleId: "",
    maintenanceType: "GENERAL_SERVICE",
    description: "",
    scheduledDate: "",
    cost: "",
    serviceProvider: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    fetch(`${API}/vehicles`)
      .then((response) => response.json())
      .then((result) => setVehicles(result.data || []));
  }, [open]);

  if (!open) return null;

  const update = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      const response = await fetch(`${API}/maintenance`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Failed to schedule maintenance");
      }

      await onCreated();

      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/30 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-[20px] border border-border/50 bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-text-primary">
              Schedule Maintenance
            </h2>

            <p className="text-[10px] text-text-secondary">
              Create a new vehicle service record
            </p>
          </div>

          <button type="button" onClick={onClose}>
            <X size={18} className="text-text-secondary" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 px-6 py-5">
          <Field label="Vehicle">
            <select
              required
              value={form.vehicleId}
              onChange={(e) => update("vehicleId", e.target.value)}
              className="input"
            >
              <option value="">Select Vehicle</option>

              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.registrationNumber}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Maintenance Type">
            <select
              value={form.maintenanceType}
              onChange={(e) => update("maintenanceType", e.target.value)}
              className="input"
            >
              {maintenanceTypes.map((type) => (
                <option key={type} value={type}>
                  {formatType(type)}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Scheduled Date">
            <input
              required
              type="date"
              value={form.scheduledDate}
              onChange={(e) => update("scheduledDate", e.target.value)}
              className="input"
            />
          </Field>

          <Field label="Estimated Cost">
            <input
              type="number"
              value={form.cost}
              onChange={(e) => update("cost", e.target.value)}
              className="input"
              placeholder="₹ 0"
            />
          </Field>

          <Field label="Service Provider">
            <input
              value={form.serviceProvider}
              onChange={(e) => update("serviceProvider", e.target.value)}
              className="input"
              placeholder="Workshop or service centre"
            />
          </Field>

          <div className="col-span-2">
            <Field label="Description">
              <textarea
                required
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                className="input min-h-20 resize-none py-3"
                placeholder="Describe the maintenance work..."
              />
            </Field>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-border/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-xl border border-border px-4 text-[11px] font-semibold text-text-secondary"
          >
            Cancel
          </button>

          <button
            disabled={saving}
            className="h-9 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-5 text-[11px] font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Scheduling..." : "Schedule Maintenance"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] font-semibold text-text-primary">
        {label}
      </span>

      {children}
    </label>
  );
}

export default Maintenance;
