import { useState, useMemo } from "react";
import {
  Plus,
  ChevronDown,
  Search,
  Download,
  Truck,
  CheckCircle2,
  Wrench,
  Archive,
  ArrowUpDown,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Demo data — swap this out for data from your API.
// ---------------------------------------------------------------------------
const INITIAL_VEHICLES = [
  { id: 1, regNo: "TS09AB1234", name: "Tata Prima 5530", type: "Truck", capacity: "30 Tons", odometer: 185230, cost: 4200000, status: "Available" },
  { id: 2, regNo: "AP28CD9012", name: "Ashok Leyland 4825", type: "Trailer", capacity: "40 Tons", odometer: 322810, cost: 5850000, status: "On Trip" },
  { id: 3, regNo: "KA51EF7481", name: "BharatBenz 2823R", type: "Truck", capacity: "28 Tons", odometer: 210450, cost: 3975000, status: "Available" },
  { id: 4, regNo: "MH12GH3456", name: "Eicher Pro 3015", type: "LCV", capacity: "7 Tons", odometer: 91200, cost: 1875000, status: "In Shop" },
  { id: 5, regNo: "TS08JK6789", name: "Volvo FM 460", type: "Truck", capacity: "26 Tons", odometer: 245600, cost: 7120000, status: "On Trip" },
  { id: 6, regNo: "RJ14KL9801", name: "Tata 1613", type: "Truck", capacity: "12 Tons", odometer: 312000, cost: 2130000, status: "Retired" },
  { id: 7, regNo: "GJ05MN4321", name: "Mahindra Blazo X 31", type: "Tipper", capacity: "25 Tons", odometer: 164780, cost: 3680000, status: "Available" },
  { id: 8, regNo: "UP16OP7654", name: "Ashok Leyland Dost+", type: "LCV", capacity: "3.5 Tons", odometer: 68900, cost: 925000, status: "In Shop" },
  { id: 9, regNo: "DL03QR1122", name: "Tata Signa 4021", type: "Truck", capacity: "21 Tons", odometer: 132400, cost: 3450000, status: "Available" },
  { id: 10, regNo: "PB07ST3344", name: "Volvo FMX 460", type: "Tipper", capacity: "32 Tons", odometer: 278900, cost: 8100000, status: "On Trip" },
  { id: 11, regNo: "HR26UV5566", name: "Eicher Pro 6031", type: "Truck", capacity: "31 Tons", odometer: 198000, cost: 4550000, status: "Available" },
  { id: 12, regNo: "WB09WX7788", name: "Ashok Leyland Ecomet", type: "LCV", capacity: "9 Tons", odometer: 54200, cost: 2100000, status: "In Shop" },
];

const STATUS_OPTIONS = ["All Status", "Available", "On Trip", "In Shop", "Retired"];
const TYPE_OPTIONS = ["All Types", "Truck", "Trailer", "LCV", "Tipper"];
const VEHICLE_TYPES = ["Truck", "Trailer", "LCV", "Tipper"];
const VEHICLE_STATUSES = ["Available", "On Trip", "In Shop", "Retired"];
const SORT_OPTIONS = [
  { value: "regNo", label: "Registration No." },
  { value: "name", label: "Vehicle Name" },
  { value: "odometer", label: "Odometer" },
  { value: "cost", label: "Acquisition Cost" },
];
const ROWS_PER_PAGE_OPTIONS = [5, 10, 25, 50];

const STATUS_STYLES = {
  Available: "bg-green-50 text-green-700",
  "On Trip": "bg-blue-50 text-blue-700",
  "In Shop": "bg-amber-50 text-amber-700",
  Retired: "bg-slate-100 text-slate-600",
};

const STATUS_DOT = {
  Available: "bg-green-500",
  "On Trip": "bg-blue-500",
  "In Shop": "bg-amber-500",
  Retired: "bg-slate-400",
};

const REG_NO_REGEX = /^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$/i;

function formatINR(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function Dropdown({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 whitespace-nowrap"
      >
        {label ? `${label}: ${value}` : value}
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 mt-1 w-48 rounded-lg border border-slate-200 bg-white shadow-lg py-1 z-20">
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 ${
                  opt === value ? "text-blue-600 font-medium" : "text-slate-700"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Add Vehicle modal
// ---------------------------------------------------------------------------
const EMPTY_FORM = {
  regNo: "",
  name: "",
  type: "Truck",
  capacityValue: "",
  odometer: "",
  cost: "",
  status: "Available",
};

function AddVehicleModal({ onClose, onSave, existingRegNos }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const setField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const next = {};

    if (!form.regNo.trim()) {
      next.regNo = "Registration number is required.";
    } else if (!REG_NO_REGEX.test(form.regNo.trim())) {
      next.regNo = "Use format like TS09AB1234.";
    } else if (existingRegNos.includes(form.regNo.trim().toUpperCase())) {
      next.regNo = "This vehicle is already registered.";
    }

    if (!form.name.trim()) next.name = "Vehicle name / model is required.";

    if (!form.capacityValue.toString().trim()) {
      next.capacityValue = "Max load capacity is required.";
    } else if (isNaN(Number(form.capacityValue)) || Number(form.capacityValue) <= 0) {
      next.capacityValue = "Enter a valid positive number.";
    }

    if (form.odometer.toString().trim() === "") {
      next.odometer = "Odometer reading is required.";
    } else if (isNaN(Number(form.odometer)) || Number(form.odometer) < 0) {
      next.odometer = "Enter a valid odometer reading.";
    }

    if (!form.cost.toString().trim()) {
      next.cost = "Acquisition cost is required.";
    } else if (isNaN(Number(form.cost)) || Number(form.cost) <= 0) {
      next.cost = "Enter a valid positive amount.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 600)); // simulate save
    setIsSaving(false);

    onSave({
      id: Date.now(),
      regNo: form.regNo.trim().toUpperCase(),
      name: form.name.trim(),
      type: form.type,
      capacity: `${Number(form.capacityValue)} Tons`,
      odometer: Number(form.odometer),
      cost: Number(form.cost),
      status: form.status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Add Vehicle</h3>
            <p className="text-sm text-slate-500">Register a new vehicle to the fleet</p>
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
          {/* Registration No. */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Registration Number
            </label>
            <input
              value={form.regNo}
              onChange={(e) => setField("regNo", e.target.value)}
              placeholder="e.g. TS09AB1234"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                errors.regNo
                  ? "border-red-400 focus:ring-red-400"
                  : "border-slate-200 focus:ring-blue-500 focus:border-blue-500"
              }`}
            />
            {errors.regNo && <p className="mt-1 text-xs text-red-600">{errors.regNo}</p>}
          </div>

          {/* Vehicle Name / Model */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Vehicle Name / Model
            </label>
            <input
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder="e.g. Tata Prima 5530"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                errors.name
                  ? "border-red-400 focus:ring-red-400"
                  : "border-slate-200 focus:ring-blue-500 focus:border-blue-500"
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          {/* Type + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Vehicle Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setField("type", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {VEHICLE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setField("status", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {VEHICLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Capacity + Odometer */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Max Load Capacity (Tons)
              </label>
              <input
                value={form.capacityValue}
                onChange={(e) => setField("capacityValue", e.target.value)}
                placeholder="e.g. 30"
                inputMode="decimal"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                  errors.capacityValue
                    ? "border-red-400 focus:ring-red-400"
                    : "border-slate-200 focus:ring-blue-500 focus:border-blue-500"
                }`}
              />
              {errors.capacityValue && (
                <p className="mt-1 text-xs text-red-600">{errors.capacityValue}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Odometer (km)
              </label>
              <input
                value={form.odometer}
                onChange={(e) => setField("odometer", e.target.value)}
                placeholder="e.g. 5000"
                inputMode="numeric"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                  errors.odometer
                    ? "border-red-400 focus:ring-red-400"
                    : "border-slate-200 focus:ring-blue-500 focus:border-blue-500"
                }`}
              />
              {errors.odometer && <p className="mt-1 text-xs text-red-600">{errors.odometer}</p>}
            </div>
          </div>

          {/* Acquisition cost */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Acquisition Cost (₹)
            </label>
            <input
              value={form.cost}
              onChange={(e) => setField("cost", e.target.value)}
              placeholder="e.g. 4200000"
              inputMode="numeric"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                errors.cost
                  ? "border-red-400 focus:ring-red-400"
                  : "border-slate-200 focus:ring-blue-500 focus:border-blue-500"
              }`}
            />
            {errors.cost && <p className="mt-1 text-xs text-red-600">{errors.cost}</p>}
          </div>

          {/* Actions */}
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
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Save Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function Fleet() {
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [sortBy, setSortBy] = useState("regNo");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState(null);

  const stats = useMemo(() => {
    const total = vehicles.length;
    const byStatus = (s) => vehicles.filter((v) => v.status === s).length;
    const pct = (n) => (total === 0 ? "0.0" : ((n / total) * 100).toFixed(1));
    return [
      { label: "Total Vehicles", value: total, sub: "All registered vehicles", icon: Truck, color: "bg-blue-600" },
      { label: "Available", value: byStatus("Available"), sub: `${pct(byStatus("Available"))}% of total`, icon: CheckCircle2, color: "bg-green-500" },
      { label: "On Trip", value: byStatus("On Trip"), sub: `${pct(byStatus("On Trip"))}% of total`, icon: Truck, color: "bg-sky-500" },
      { label: "In Shop", value: byStatus("In Shop"), sub: `${pct(byStatus("In Shop"))}% of total`, icon: Wrench, color: "bg-amber-500" },
      { label: "Retired", value: byStatus("Retired"), sub: `${pct(byStatus("Retired"))}% of total`, icon: Archive, color: "bg-slate-400" },
    ];
  }, [vehicles]);

  const filtered = useMemo(() => {
    let rows = vehicles.filter((v) => {
      const matchesSearch =
        !search.trim() ||
        v.regNo.toLowerCase().includes(search.toLowerCase()) ||
        v.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All Status" || v.status === statusFilter;
      const matchesType = typeFilter === "All Types" || v.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });

    rows = [...rows].sort((a, b) => {
      let av = a[sortBy];
      let bv = b[sortBy];
      if (typeof av === "string") {
        av = av.toLowerCase();
        bv = bv.toLowerCase();
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return rows;
  }, [vehicles, search, statusFilter, typeFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const toggleRegNoSort = () => {
    if (sortBy === "regNo") {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy("regNo");
      setSortDir("asc");
    }
  };

  const handleExport = () => {
    const header = ["Registration No.", "Vehicle Name", "Type", "Max Load", "Odometer", "Acquisition Cost", "Status"];
    const rows = filtered.map((v) => [v.regNo, v.name, v.type, v.capacity, v.odometer, v.cost, v.status]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vehicle-registry.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveVehicle = (newVehicle) => {
    setVehicles((prev) => [newVehicle, ...prev]);
    setShowAddModal(false);
    setPage(1);
    setToast(`${newVehicle.regNo} was added to the registry.`);
    setTimeout(() => setToast(null), 3500);
  };

  const pageNumbers = useMemo(() => {
    const pages = [];
    if (totalPages <= 6) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, 2, 3, "…", totalPages);
    }
    return pages;
  }, [totalPages]);

  return (
    <div className="min-h-screen bg-slate-50 px-8 py-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-green-600 text-white px-4 py-3 text-sm font-medium shadow-lg">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vehicle Registry</h1>
          <p className="text-slate-500 mt-1">Manage fleet vehicles and operational status</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {stats.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className={`h-11 w-11 rounded-xl ${color} flex items-center justify-center`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <button type="button" className="text-slate-400 hover:text-slate-600">
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
            <div className="text-sm text-slate-500">{label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">{value}</div>
            <div className="text-xs text-slate-400 mt-1">{sub}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by reg. number, vehicle name..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <Dropdown
          label="Status"
          value={statusFilter}
          options={STATUS_OPTIONS}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        />
        <Dropdown
          label="Vehicle Type"
          value={typeFilter}
          options={TYPE_OPTIONS}
          onChange={(v) => {
            setTypeFilter(v);
            setPage(1);
          }}
        />
        <Dropdown
          label="Sort by"
          value={SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
          options={SORT_OPTIONS.map((o) => o.label)}
          onChange={(label) => {
            const opt = SORT_OPTIONS.find((o) => o.label === label);
            if (opt) setSortBy(opt.value);
          }}
        />

        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-6 py-3 font-semibold">
                  <button
                    type="button"
                    onClick={toggleRegNoSort}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    Registration No.
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-6 py-3 font-semibold">Vehicle Name / Model</th>
                <th className="px-6 py-3 font-semibold">Vehicle Type</th>
                <th className="px-6 py-3 font-semibold">Max Load Capacity</th>
                <th className="px-6 py-3 font-semibold">Odometer</th>
                <th className="px-6 py-3 font-semibold">Acquisition Cost</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{v.regNo}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-12 rounded-md bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                        <Truck className="h-5 w-5 text-slate-400" />
                      </div>
                      <span className="text-slate-800">{v.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{v.type}</td>
                  <td className="px-6 py-4 text-slate-600">{v.capacity}</td>
                  <td className="px-6 py-4 text-slate-600">{v.odometer.toLocaleString("en-IN")} km</td>
                  <td className="px-6 py-4 text-slate-600">{formatINR(v.cost)}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[v.status]}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[v.status]}`} />
                      {v.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <RowActions vehicle={v} />
                  </td>
                </tr>
              ))}

              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    No vehicles match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-t border-slate-100">
          <p className="text-sm text-slate-500">
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{" "}
            {Math.min(currentPage * rowsPerPage, filtered.length)} of {filtered.length} vehicles
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {pageNumbers.map((p, idx) =>
              p === "…" ? (
                <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-400 text-sm">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 flex items-center justify-center rounded-lg text-sm font-medium ${
                    p === currentPage
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Rows per page:</span>
            <Dropdown
              value={String(rowsPerPage)}
              options={ROWS_PER_PAGE_OPTIONS.map(String)}
              onChange={(v) => {
                setRowsPerPage(Number(v));
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Add Vehicle modal */}
      {showAddModal && (
        <AddVehicleModal
          onClose={() => setShowAddModal(false)}
          onSave={handleSaveVehicle}
          existingRegNos={vehicles.map((v) => v.regNo.toUpperCase())}
        />
      )}
    </div>
  );
}

function RowActions({ vehicle }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-slate-400 hover:text-slate-600 p-1"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 w-40 rounded-lg border border-slate-200 bg-white shadow-lg py-1 z-20 text-left">
            <button
              type="button"
              onClick={() => {
                alert(`View details for ${vehicle.regNo}`);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              View Details
            </button>
            <button
              type="button"
              onClick={() => {
                alert(`Edit ${vehicle.regNo}`);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Edit Vehicle
            </button>
            <button
              type="button"
              onClick={() => {
                alert(`Retire ${vehicle.regNo}`);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              Retire Vehicle
            </button>
          </div>
        </>
      )}
    </div>
  );
}
