import { useState, useEffect, useMemo } from "react";
import { Plus, X, Check, MapPin, Truck, User, Package, Route as RouteIcon } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLES = {
  Draft: "bg-slate-100 text-slate-600",
  Dispatched: "bg-blue-50 text-blue-700",
  Completed: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const STATUS_FILTERS = ["All", "Draft", "Dispatched", "Completed", "Cancelled"];

function CreateTripModal({ onClose, onCreated }) {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState({
    source: "",
    destination: "",
    vehicleId: "",
    driverId: "",
    cargoWeight: "",
    plannedDistance: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    api.get("/vehicles/available").then(setVehicles).catch(() => {});
    api.get("/drivers/available").then(setDrivers).catch(() => {});
  }, []);

  const selectedVehicle = vehicles.find((v) => String(v.id) === String(form.vehicleId));

  const setField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.source.trim()) next.source = "Source is required.";
    if (!form.destination.trim()) next.destination = "Destination is required.";
    if (!form.vehicleId) next.vehicleId = "Select a vehicle.";
    if (!form.driverId) next.driverId = "Select a driver.";
    if (!form.cargoWeight || Number(form.cargoWeight) <= 0) {
      next.cargoWeight = "Enter a valid cargo weight.";
    } else if (selectedVehicle && Number(form.cargoWeight) > Number(selectedVehicle.max_load_capacity)) {
      next.cargoWeight = `Exceeds vehicle capacity of ${Number(selectedVehicle.max_load_capacity).toLocaleString("en-IN")} kg.`;
    }
    if (!form.plannedDistance || Number(form.plannedDistance) <= 0) {
      next.plannedDistance = "Enter a valid planned distance.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setIsSaving(true);
    try {
      const trip = await api.post("/trips", {
        source: form.source.trim(),
        destination: form.destination.trim(),
        vehicleId: Number(form.vehicleId),
        driverId: Number(form.driverId),
        cargoWeight: Number(form.cargoWeight),
        plannedDistance: Number(form.plannedDistance),
      });
      onCreated(trip);
    } catch (err) {
      setServerError(err.message || "Failed to create trip.");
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
            <h3 className="text-lg font-bold text-slate-900">Create Trip</h3>
            <p className="text-sm text-slate-500">Draft a trip, then dispatch when ready</p>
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Source</label>
              <input
                value={form.source}
                onChange={(e) => setField("source", e.target.value)}
                placeholder="e.g. Hyderabad"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                  errors.source ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.source && <p className="mt-1 text-xs text-red-600">{errors.source}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Destination</label>
              <input
                value={form.destination}
                onChange={(e) => setField("destination", e.target.value)}
                placeholder="e.g. Vijayawada"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                  errors.destination ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.destination && <p className="mt-1 text-xs text-red-600">{errors.destination}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Vehicle <span className="text-slate-400 font-normal">(available only)</span>
            </label>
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
                  {v.reg_no} — {v.name} (max {Number(v.max_load_capacity).toLocaleString("en-IN")} kg)
                </option>
              ))}
            </select>
            {errors.vehicleId && <p className="mt-1 text-xs text-red-600">{errors.vehicleId}</p>}
            {vehicles.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">No vehicles are currently available for dispatch.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Driver <span className="text-slate-400 font-normal">(available, valid license only)</span>
            </label>
            <select
              value={form.driverId}
              onChange={(e) => setField("driverId", e.target.value)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 ${
                errors.driverId ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
              }`}
            >
              <option value="">Select a driver</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.license_number}
                </option>
              ))}
            </select>
            {errors.driverId && <p className="mt-1 text-xs text-red-600">{errors.driverId}</p>}
            {drivers.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">No drivers are currently available for dispatch.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Cargo Weight (kg)</label>
              <input
                value={form.cargoWeight}
                onChange={(e) => setField("cargoWeight", e.target.value)}
                inputMode="decimal"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                  errors.cargoWeight ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.cargoWeight && <p className="mt-1 text-xs text-red-600">{errors.cargoWeight}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Planned Distance (km)</label>
              <input
                value={form.plannedDistance}
                onChange={(e) => setField("plannedDistance", e.target.value)}
                inputMode="decimal"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                  errors.plannedDistance ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:ring-blue-500"
                }`}
              />
              {errors.plannedDistance && <p className="mt-1 text-xs text-red-600">{errors.plannedDistance}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 pb-1">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
            >
              {isSaving ? "Creating..." : "Create Draft Trip"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CompleteTripModal({ trip, onClose, onCompleted }) {
  const [actualDistance, setActualDistance] = useState(trip.planned_distance || "");
  const [fuelConsumed, setFuelConsumed] = useState("");
  const [fuelCost, setFuelCost] = useState("");
  const [revenue, setRevenue] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!actualDistance || !fuelConsumed) {
      setError("Actual distance and fuel consumed are required.");
      return;
    }
    setIsSaving(true);
    try {
      const updated = await api.post(`/trips/${trip.id}/complete`, {
        actualDistance: Number(actualDistance),
        fuelConsumed: Number(fuelConsumed),
        fuelCost: Number(fuelCost || 0),
        revenue: Number(revenue || 0),
      });
      onCompleted(updated);
    } catch (err) {
      setError(err.message || "Failed to complete trip.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Complete Trip</h3>
          <button type="button" onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Final Odometer Distance (km)</label>
            <input
              value={actualDistance}
              onChange={(e) => setActualDistance(e.target.value)}
              inputMode="decimal"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Fuel Consumed (liters)</label>
            <input
              value={fuelConsumed}
              onChange={(e) => setFuelConsumed(e.target.value)}
              inputMode="decimal"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Fuel Cost (₹)</label>
              <input
                value={fuelCost}
                onChange={(e) => setFuelCost(e.target.value)}
                inputMode="decimal"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Revenue (₹)</label>
              <input
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                inputMode="decimal"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-70"
            >
              {isSaving ? "Saving..." : "Mark Completed"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Trips() {
  const { user } = useAuth();
  const canManage = user?.role === "fleet_manager" || user?.role === "driver";

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [completingTrip, setCompletingTrip] = useState(null);
  const [toast, setToast] = useState(null);

  const load = () => {
    setLoading(true);
    setLoadError("");
    api
      .get("/trips")
      .then(setTrips)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const filtered = useMemo(() => {
    if (statusFilter === "All") return trips;
    return trips.filter((t) => t.status === statusFilter);
  }, [trips, statusFilter]);

  const handleDispatch = async (trip) => {
    try {
      const updated = await api.post(`/trips/${trip.id}/dispatch`);
      setTrips((prev) => prev.map((t) => (t.id === trip.id ? updated : t)));
      showToast(`Trip #${trip.id} dispatched.`);
    } catch (err) {
      showToast(err.message || "Failed to dispatch trip.");
    }
  };

  const handleCancel = async (trip) => {
    if (!window.confirm(`Cancel trip #${trip.id}?`)) return;
    try {
      const updated = await api.post(`/trips/${trip.id}/cancel`);
      setTrips((prev) => prev.map((t) => (t.id === trip.id ? updated : t)));
      showToast(`Trip #${trip.id} cancelled.`);
    } catch (err) {
      showToast(err.message || "Failed to cancel trip.");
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
          <h1 className="text-3xl font-bold text-slate-900">Trip Management</h1>
          <p className="text-slate-500 mt-1">Create, dispatch, and track deliveries</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Create Trip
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

      {loading ? (
        <p className="py-12 text-center text-slate-400">Loading trips...</p>
      ) : loadError ? (
        <p className="py-12 text-center text-red-500">{loadError}</p>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-slate-400">No trips found.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((trip) => (
            <div key={trip.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 text-slate-900 font-semibold">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  {trip.source} → {trip.destination}
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[trip.status]}`}>
                  {trip.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm text-slate-600 mb-4">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-slate-400" /> {trip.vehicle_reg_no}
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-400" /> {trip.driver_name}
                </div>
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-slate-400" /> {trip.cargo_weight} kg
                </div>
                <div className="flex items-center gap-2">
                  <RouteIcon className="h-4 w-4 text-slate-400" /> {trip.planned_distance} km planned
                  {trip.actual_distance ? ` (${trip.actual_distance} km actual)` : ""}
                </div>
              </div>

              {canManage && (
                <div className="flex items-center gap-2">
                  {trip.status === "Draft" && (
                    <>
                      <button
                        onClick={() => handleDispatch(trip)}
                        className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Dispatch
                      </button>
                      <button
                        onClick={() => handleCancel(trip)}
                        className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {trip.status === "Dispatched" && (
                    <>
                      <button
                        onClick={() => setCompletingTrip(trip)}
                        className="rounded-lg bg-green-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-700"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => handleCancel(trip)}
                        className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateTripModal
          onClose={() => setShowCreate(false)}
          onCreated={(trip) => {
            setTrips((prev) => [trip, ...prev]);
            setShowCreate(false);
            showToast(`Trip #${trip.id} created as Draft.`);
          }}
        />
      )}

      {completingTrip && (
        <CompleteTripModal
          trip={completingTrip}
          onClose={() => setCompletingTrip(null)}
          onCompleted={(updated) => {
            setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
            setCompletingTrip(null);
            showToast(`Trip #${updated.id} marked completed.`);
          }}
        />
      )}
    </div>
  );
}
