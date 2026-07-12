import React, { useState, useMemo, useEffect } from "react";
import {
    Plus,
    X,
    ChevronLeft,
    ChevronRight,
    Phone,
    ShieldCheck,
    Calendar,
    IdCard,
    Pencil,
    Trash2,
    AlertTriangle,
    Save,
} from "lucide-react";

// Pure UI components & static constants imported from separate modules

import StatusBadge from "../components/common/StatusBadge";
import SafetyScoreBar from "../components/common/SafetyScoreBar";
import {
    CATEGORIES,
    STATUSES,
    DRIVER_STATUS_OPTIONS,
    INITIAL_DRIVERS,
} from "../constants/driverData";

const PAGE_SIZE = 10;

import Sidebar from "../components/layout/Sidebar";

// ---------------------------------------------------------------------------
// Form Validation Helper
// ---------------------------------------------------------------------------
function validateDriverForm(form) {
    const e = {};
    if (!form.name.trim()) e.name = "Enter the driver's name";
    if (!form.licenseNumber.trim()) e.licenseNumber = "Enter a license number";
    if (!form.licenseExpiry) e.licenseExpiry = "Select an expiry date";
    if (!form.contactNumber.trim()) e.contactNumber = "Enter a contact number";
    const score = Number(form.safetyScore);
    if (form.safetyScore === "" || Number.isNaN(score) || score < 0 || score > 100)
        e.safetyScore = "Enter a score between 0 and 100";
    return e;
}

const EMPTY_FORM = {
    name: "",
    licenseNumber: "",
    licenseCategory: CATEGORIES[0],
    licenseExpiry: "",
    contactNumber: "",
    safetyScore: "",
    status: STATUSES[0],
};

// ---------------------------------------------------------------------------
// Add Driver Modal (Inline for easy API POST integration)
// ---------------------------------------------------------------------------
function AddDriverModal({ open, onClose, onAdd }) {
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});

    if (!open) return null;

    function update(field, value) {
        setForm((f) => ({ ...f, [field]: value }));
    }

    function handleSubmit() {
        const e = validateDriverForm(form);
        setErrors(e);
        if (Object.keys(e).length > 0) return;

        // TODO: When integrating API, make this an async function and call:
        // const newDriver = await api.post('/drivers', form);
        // onAdd(newDriver);
        onAdd({
            id: Date.now(),
            ...form,
            safetyScore: Number(form.safetyScore),
        });

        setForm(EMPTY_FORM);
        setErrors({});
        onClose();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
                onClick={onClose}
            />
            <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl ring-1 ring-slate-100">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-base font-semibold text-slate-800">Add driver</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-50"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">
                            Full name
                        </label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => update("name", e.target.value)}
                            placeholder="e.g. Ravi Kumar"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                        />
                        {errors.name && (
                            <p className="text-xs text-rose-600 mt-1">{errors.name}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                License number
                            </label>
                            <input
                                type="text"
                                value={form.licenseNumber}
                                onChange={(e) => update("licenseNumber", e.target.value)}
                                placeholder="DL-000000"
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                            />
                            {errors.licenseNumber && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.licenseNumber}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                License category
                            </label>
                            <select
                                value={form.licenseCategory}
                                onChange={(e) => update("licenseCategory", e.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-white"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                License expiry date
                            </label>
                            <input
                                type="date"
                                value={form.licenseExpiry}
                                onChange={(e) => update("licenseExpiry", e.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                            />
                            {errors.licenseExpiry && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.licenseExpiry}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                Contact number
                            </label>
                            <input
                                type="text"
                                value={form.contactNumber}
                                onChange={(e) => update("contactNumber", e.target.value)}
                                placeholder="+91 9XXXXXXXXX"
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                            />
                            {errors.contactNumber && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.contactNumber}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                Safety score (0-100)
                            </label>
                            <input
                                type="number"
                                min={0}
                                max={100}
                                value={form.safetyScore}
                                onChange={(e) => update("safetyScore", e.target.value)}
                                placeholder="e.g. 92"
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                            />
                            {errors.safetyScore && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.safetyScore}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                Status
                            </label>
                            <select
                                value={form.status}
                                onChange={(e) => update("status", e.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-white"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
                    <button
                        onClick={onClose}
                        className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        Add driver
                    </button>
                </div>
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// View / Edit Driver Modal (Inline for easy API PUT / DELETE integration)
// ---------------------------------------------------------------------------
function ViewDriverModal({ driver, onClose, onUpdate, onDelete }) {
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState(null);
    const [errors, setErrors] = useState({});
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        if (driver) {
            setForm({ ...driver });
            setEditing(false);
            setErrors({});
            setConfirmDelete(false);
            setSaved(false);
        }
    }, [driver]);

    if (!driver || !form) return null;

    function update(field, value) {
        setForm((f) => ({ ...f, [field]: value }));
    }

    function handleUpdateClick() {
        setEditing(true);
        setConfirmDelete(false);
        setSaved(false);
    }

    function handleCancelEdit() {
        setForm({ ...driver });
        setErrors({});
        setEditing(false);
    }

    function handleSave() {
        const e = validateDriverForm(form);
        setErrors(e);
        if (Object.keys(e).length > 0) return;

        // TODO: When integrating API, make this an async function and call:
        // await api.put(`/drivers/${driver.id}`, form);
        onUpdate(driver.id, {
            ...form,
            safetyScore: Number(form.safetyScore),
        });
        setEditing(false);
        setSaved(true);
    }

    function handleDelete() {
        // TODO: When integrating API, make this an async function and call:
        // await api.delete(`/drivers/${driver.id}`);
        onDelete(driver.id);
        onClose();
    }

    const rows = [
        { label: "License number", field: "licenseNumber", icon: IdCard, type: "text" },
        {
            label: "License category",
            field: "licenseCategory",
            icon: IdCard,
            type: "select",
            options: CATEGORIES,
        },
        {
            label: "License expiry",
            field: "licenseExpiry",
            icon: Calendar,
            type: "date",
        },
        { label: "Contact number", field: "contactNumber", icon: Phone, type: "text" },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
                onClick={onClose}
            />
            <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl ring-1 ring-slate-100">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-base font-semibold text-slate-800">
                        {editing ? "Edit driver" : "Driver details"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-50"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="px-6 py-5 max-h-[65vh] overflow-y-auto">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="h-12 w-12 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 font-semibold">
                            {driver.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                            {editing ? (
                                <>
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => update("name", e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 mb-1"
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-rose-600">{errors.name}</p>
                                    )}
                                </>
                            ) : (
                                <>
                                    <p className="text-sm font-semibold text-slate-800">
                                        {driver.name}
                                    </p>
                                    <StatusBadge status={driver.status} />
                                </>
                            )}
                        </div>
                    </div>

                    {saved && !editing && (
                        <div className="mb-4 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-2 ring-1 ring-inset ring-emerald-200">
                            Driver record updated successfully.
                        </div>
                    )}

                    <div className="space-y-3 mb-5">
                        {rows.map(({ label, field, icon: Icon, type, options }) => (
                            <div key={field}>
                                {editing ? (
                                    <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                                        <label className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                                            <Icon size={14} />
                                            {label}
                                        </label>
                                        {type === "select" ? (
                                            <select
                                                value={form[field]}
                                                onChange={(e) => update(field, e.target.value)}
                                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                                            >
                                                {options.map((o) => (
                                                    <option key={o} value={o}>
                                                        {o}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                type={type}
                                                value={form[field]}
                                                onChange={(e) => update(field, e.target.value)}
                                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                                            />
                                        )}
                                        {errors[field] && (
                                            <p className="text-xs text-rose-600 mt-1">
                                                {errors[field]}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                                        <span className="flex items-center gap-2 text-xs text-slate-500">
                                            <Icon size={14} />
                                            {label}
                                        </span>
                                        <span className="text-sm font-medium text-slate-800">
                                            {driver[field]}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="rounded-lg border border-slate-100 px-3 py-3 mb-5">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="flex items-center gap-2 text-xs text-slate-500">
                                <ShieldCheck size={14} />
                                Safety score
                            </span>
                            {!editing && (
                                <span className="text-sm font-semibold text-slate-800">
                                    {driver.safetyScore} / 100
                                </span>
                            )}
                        </div>
                        {editing ? (
                            <input
                                type="number"
                                min={0}
                                max={100}
                                value={form.safetyScore}
                                onChange={(e) => update("safetyScore", e.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                            />
                        ) : (
                            <SafetyScoreBar score={driver.safetyScore} />
                        )}
                        {errors.safetyScore && (
                            <p className="text-xs text-rose-600 mt-1">{errors.safetyScore}</p>
                        )}
                    </div>

                    {editing && (
                        <div className="rounded-lg border border-slate-100 px-3 py-3 mb-1">
                            <label className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                                <ShieldCheck size={14} />
                                Driver status
                            </label>
                            <select
                                value={
                                    DRIVER_STATUS_OPTIONS.includes(form.status)
                                        ? form.status
                                        : DRIVER_STATUS_OPTIONS[0]
                                }
                                onChange={(e) => update("status", e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                            >
                                {DRIVER_STATUS_OPTIONS.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                        {s === "Suspended" ? " (external reason)" : ""}
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-slate-400 mt-1.5">
                                Saving will update the driver's operational status immediately.
                            </p>
                        </div>
                    )}

                    {confirmDelete && (
                        <div className="mt-4 rounded-lg bg-rose-50 ring-1 ring-inset ring-rose-200 px-3 py-3">
                            <div className="flex items-start gap-2 mb-2.5">
                                <AlertTriangle size={16} className="text-rose-600 mt-0.5 shrink-0" />
                                <p className="text-xs text-rose-700 leading-relaxed">
                                    This will permanently delete{" "}
                                    <span className="font-semibold">{driver.name}</span>'s driver
                                    record. This action cannot be undone.
                                </p>
                            </div>
                            <div className="flex items-center justify-end gap-2">
                                <button
                                    onClick={() => setConfirmDelete(false)}
                                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
                                >
                                    Yes, delete permanently
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-100">
                    <button
                        onClick={() => setConfirmDelete(true)}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                        <Trash2 size={14} />
                        Remove driver
                    </button>

                    <div className="flex items-center gap-2">
                        {editing ? (
                            <>
                                <button
                                    onClick={handleCancelEdit}
                                    className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Save size={15} />
                                    Save changes
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={onClose}
                                    className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={handleUpdateClick}
                                    className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Pencil size={14} />
                                    Update
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Main Dashboard Page
// ---------------------------------------------------------------------------
export default function DriverDashboard() {
    // TODO: Replace INITIAL_DRIVERS with an empty array [] when fetching from API
    const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
    const [page, setPage] = useState(1);
    const [addOpen, setAddOpen] = useState(false);
    const [viewDriverId, setViewDriverId] = useState(null);

    // TODO: Add useEffect here to fetch drivers on component mount:
    /*
    useEffect(() => {
      async function fetchDrivers() {
        const response = await api.get('/drivers');
        setDrivers(response.data);
      }
      fetchDrivers();
    }, []);
    */

    const totalPages = Math.max(1, Math.ceil(drivers.length / PAGE_SIZE));

    useEffect(() => {
        if (page > totalPages) setPage(totalPages);
    }, [totalPages, page]);

    const pageDrivers = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return drivers.slice(start, start + PAGE_SIZE);
    }, [drivers, page]);

    const viewDriver = useMemo(
        () => drivers.find((d) => d.id === viewDriverId) || null,
        [drivers, viewDriverId]
    );

    function handleAddDriver(driver) {
        setDrivers((d) => [driver, ...d]);
        setPage(1);
    }

    function handleUpdateDriver(id, updates) {
        setDrivers((d) => d.map((x) => (x.id === id ? { ...x, ...updates } : x)));
    }

    function handleDeleteDriver(id) {
        setDrivers((d) => d.filter((x) => x.id !== id));
        setViewDriverId(null);
    }

    function goToPage(p) {
        setPage(Math.min(Math.max(1, p), totalPages));
    }

    const start = drivers.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, drivers.length);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <Sidebar />

            <div className="flex-1 min-w-0 flex flex-col">
                <header className="h-16 flex items-center justify-between px-6 md:px-8 border-b border-slate-200 bg-white">
                    <div>
                        <h1 className="text-lg font-semibold text-slate-800">Drivers</h1>
                        <p className="text-xs text-slate-400">
                            {drivers.length} drivers on record
                        </p>
                    </div>
                    <button
                        onClick={() => setAddOpen(true)}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
                    >
                        <Plus size={16} />
                        Add driver
                    </button>
                </header>

                <main className="flex-1 px-6 md:px-8 py-6">
                    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            Name
                                        </th>
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            License number
                                        </th>
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            Category
                                        </th>
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            License expiry
                                        </th>
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            Contact
                                        </th>
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            Safety score
                                        </th>
                                        <th className="text-left font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            Status
                                        </th>
                                        <th className="text-right font-medium text-slate-500 px-5 py-3 whitespace-nowrap">
                                            &nbsp;
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pageDrivers.map((driver, idx) => (
                                        <tr
                                            key={driver.id}
                                            className={`${idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"
                                                } hover:bg-blue-50/30 transition-colors border-b border-slate-100 last:border-b-0`}
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-8 w-8 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 text-xs font-semibold">
                                                        {driver.name
                                                            .split(" ")
                                                            .map((n) => n[0])
                                                            .join("")}
                                                    </div>
                                                    <span className="font-medium text-slate-800 whitespace-nowrap">
                                                        {driver.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                                                {driver.licenseNumber}
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                                                {driver.licenseCategory}
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                                                {driver.licenseExpiry}
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                                                {driver.contactNumber}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <SafetyScoreBar score={driver.safetyScore} />
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <StatusBadge status={driver.status} />
                                            </td>
                                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                <button
                                                    onClick={() => setViewDriverId(driver.id)}
                                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                                                >
                                                    View more
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {pageDrivers.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-5 py-10 text-center text-sm text-slate-400"
                                            >
                                                No drivers on record. Add a driver to get started.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200">
                            <p className="text-xs text-slate-500">
                                Showing <span className="font-medium text-slate-700">{start}</span>{" "}
                                to <span className="font-medium text-slate-700">{end}</span> of{" "}
                                <span className="font-medium text-slate-700">
                                    {drivers.length}
                                </span>{" "}
                                drivers
                            </p>
                            <div className="flex items-center gap-1.5">
                                <button
                                    onClick={() => goToPage(page - 1)}
                                    disabled={page === 1}
                                    className="flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white"
                                >
                                    <ChevronLeft size={15} />
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                                    (p) => (
                                        <button
                                            key={p}
                                            onClick={() => goToPage(p)}
                                            className={`h-8 w-8 rounded-lg text-xs font-medium transition-colors ${p === page
                                                ? "bg-blue-600 text-white"
                                                : "text-slate-500 hover:bg-slate-50 border border-slate-200"
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    )
                                )}
                                <button
                                    onClick={() => goToPage(page + 1)}
                                    disabled={page === totalPages}
                                    className="flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white"
                                >
                                    <ChevronRight size={15} />
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <AddDriverModal
                open={addOpen}
                onClose={() => setAddOpen(false)}
                onAdd={handleAddDriver}
            />
            <ViewDriverModal
                driver={viewDriver}
                onClose={() => setViewDriverId(null)}
                onUpdate={handleUpdateDriver}
                onDelete={handleDeleteDriver}
            />
        </div>
    );
}