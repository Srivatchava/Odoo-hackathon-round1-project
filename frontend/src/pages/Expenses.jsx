import { useState, useEffect, useMemo } from "react";
import { Plus, X, Check, Fuel, Receipt } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const EXPENSE_CATEGORIES = ["Toll", "Maintenance", "Other"];

function AddFuelModal({ vehicles, onClose, onCreated }) {
  const [form, setForm] = useState({ vehicleId: "", liters: "", cost: "", logDate: new Date().toISOString().slice(0, 10) });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.vehicleId || !form.liters || !form.cost || !form.logDate) {
      setError("All fields are required.");
      return;
    }
    setIsSaving(true);
    try {
      const log = await api.post("/expenses/fuel", {
        vehicleId: Number(form.vehicleId),
        liters: Number(form.liters),
        cost: Number(form.cost),
        logDate: form.logDate,
      });
      onCreated(log);
    } catch (err) {
      setError(err.message || "Failed to log fuel.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Log Fuel</h3>
          <button type="button" onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Vehicle</label>
            <select
              value={form.vehicleId}
              onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.reg_no} — {v.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Liters</label>
              <input value={form.liters} onChange={(e) => setForm((f) => ({ ...f, liters: e.target.value }))} inputMode="decimal" className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Cost (₹)</label>
              <input value={form.cost} onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))} inputMode="decimal" className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
            <input type="date" value={form.logDate} onChange={(e) => setForm((f) => ({ ...f, logDate: e.target.value }))} className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70">
              {isSaving ? "Saving..." : "Save Fuel Log"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddExpenseModal({ vehicles, onClose, onCreated }) {
  const [form, setForm] = useState({ vehicleId: "", category: "Toll", amount: "", description: "", expenseDate: new Date().toISOString().slice(0, 10) });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.vehicleId || !form.amount || !form.expenseDate) {
      setError("Vehicle, amount and date are required.");
      return;
    }
    setIsSaving(true);
    try {
      const expense = await api.post("/expenses", {
        vehicleId: Number(form.vehicleId),
        category: form.category,
        amount: Number(form.amount),
        description: form.description.trim() || null,
        expenseDate: form.expenseDate,
      });
      onCreated(expense);
    } catch (err) {
      setError(err.message || "Failed to log expense.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Log Expense</h3>
          <button type="button" onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Vehicle</label>
            <select value={form.vehicleId} onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))} className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select a vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.reg_no} — {v.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount (₹)</label>
              <input value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} inputMode="decimal" className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
            <input type="date" value={form.expenseDate} onChange={(e) => setForm((f) => ({ ...f, expenseDate: e.target.value }))} className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70">
              {isSaving ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Expenses() {
  const { user } = useAuth();
  const canManage = user?.role === "fleet_manager" || user?.role === "financial_analyst";

  const [vehicles, setVehicles] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState("fuel");
  const [showFuelModal, setShowFuelModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [toast, setToast] = useState(null);

  const load = () => {
    setLoading(true);
    setLoadError("");
    Promise.all([api.get("/vehicles"), api.get("/expenses/fuel"), api.get("/expenses")])
      .then(([v, f, e]) => {
        setVehicles(v);
        setFuelLogs(f);
        setExpenses(e);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const totals = useMemo(() => {
    const fuelTotal = fuelLogs.reduce((sum, f) => sum + Number(f.cost), 0);
    const expenseTotal = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    return { fuelTotal, expenseTotal, combined: fuelTotal + expenseTotal };
  }, [fuelLogs, expenses]);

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
          <h1 className="text-3xl font-bold text-slate-900">Fuel &amp; Expenses</h1>
          <p className="text-slate-500 mt-1">Track fuel consumption and operational spend</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button onClick={() => setShowFuelModal(true)} className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm">
              <Fuel className="h-4 w-4" />
              Log Fuel
            </button>
            <button onClick={() => setShowExpenseModal(true)} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Receipt className="h-4 w-4" />
              Log Expense
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Total Fuel Cost</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">₹{totals.fuelTotal.toLocaleString("en-IN")}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Other Expenses</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">₹{totals.expenseTotal.toLocaleString("en-IN")}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Combined Spend</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">₹{totals.combined.toLocaleString("en-IN")}</div>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab("fuel")} className={`rounded-lg px-4 py-2 text-sm font-medium border ${tab === "fuel" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200"}`}>
          Fuel Logs
        </button>
        <button onClick={() => setTab("expenses")} className={`rounded-lg px-4 py-2 text-sm font-medium border ${tab === "expenses" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200"}`}>
          Other Expenses
        </button>
      </div>

      {loading ? (
        <p className="py-12 text-center text-slate-400">Loading...</p>
      ) : loadError ? (
        <p className="py-12 text-center text-red-500">{loadError}</p>
      ) : tab === "fuel" ? (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-6 py-3 font-semibold">Vehicle</th>
                <th className="px-6 py-3 font-semibold">Liters</th>
                <th className="px-6 py-3 font-semibold">Cost</th>
                <th className="px-6 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {fuelLogs.map((f) => (
                <tr key={f.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-6 py-4 font-medium text-slate-900">{f.vehicle_reg_no}</td>
                  <td className="px-6 py-4 text-slate-600">{f.liters} L</td>
                  <td className="px-6 py-4 text-slate-600">₹{Number(f.cost).toLocaleString("en-IN")}</td>
                  <td className="px-6 py-4 text-slate-600">{f.log_date}</td>
                </tr>
              ))}
              {fuelLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    No fuel logs yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-6 py-3 font-semibold">Vehicle</th>
                <th className="px-6 py-3 font-semibold">Category</th>
                <th className="px-6 py-3 font-semibold">Amount</th>
                <th className="px-6 py-3 font-semibold">Description</th>
                <th className="px-6 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-6 py-4 font-medium text-slate-900">{e.vehicle_reg_no}</td>
                  <td className="px-6 py-4 text-slate-600">{e.category}</td>
                  <td className="px-6 py-4 text-slate-600">₹{Number(e.amount).toLocaleString("en-IN")}</td>
                  <td className="px-6 py-4 text-slate-600">{e.description || "—"}</td>
                  <td className="px-6 py-4 text-slate-600">{e.expense_date}</td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No expenses yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showFuelModal && (
        <AddFuelModal
          vehicles={vehicles}
          onClose={() => setShowFuelModal(false)}
          onCreated={(log) => {
            setFuelLogs((prev) => [log, ...prev]);
            setShowFuelModal(false);
            showToast("Fuel log saved.");
          }}
        />
      )}
      {showExpenseModal && (
        <AddExpenseModal
          vehicles={vehicles}
          onClose={() => setShowExpenseModal(false)}
          onCreated={(expense) => {
            setExpenses((prev) => [expense, ...prev]);
            setShowExpenseModal(false);
            showToast("Expense saved.");
          }}
        />
      )}
    </div>
  );
}
