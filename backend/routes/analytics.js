import express from "express";
import pool from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

// Builds the per-vehicle report rows: fuel efficiency, operational cost, ROI
async function buildVehicleReport() {
  const [vehicles] = await pool.query("SELECT * FROM vehicles");

  const report = [];
  for (const vehicle of vehicles) {
    const [[fuelAgg]] = await pool.query(
      "SELECT COALESCE(SUM(liters), 0) AS liters, COALESCE(SUM(cost), 0) AS cost FROM fuel_logs WHERE vehicle_id = ?",
      [vehicle.id]
    );
    const [[maintenanceAgg]] = await pool.query(
      "SELECT COALESCE(SUM(cost), 0) AS cost FROM maintenance_logs WHERE vehicle_id = ?",
      [vehicle.id]
    );
    const [[otherAgg]] = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS amount FROM expenses WHERE vehicle_id = ?",
      [vehicle.id]
    );
    const [[tripAgg]] = await pool.query(
      `SELECT COALESCE(SUM(actual_distance), 0) AS distance, COALESCE(SUM(revenue), 0) AS revenue
       FROM trips WHERE vehicle_id = ? AND status = 'Completed'`,
      [vehicle.id]
    );

    const fuelLiters = Number(fuelAgg.liters);
    const fuelCost = Number(fuelAgg.cost);
    const maintenanceCost = Number(maintenanceAgg.cost);
    const otherExpenses = Number(otherAgg.amount);
    const distance = Number(tripAgg.distance);
    const revenue = Number(tripAgg.revenue);

    const fuelEfficiency = fuelLiters > 0 ? distance / fuelLiters : 0;
    const operationalCost = fuelCost + maintenanceCost + otherExpenses;
    const acquisitionCost = Number(vehicle.acquisition_cost);
    const roi =
      acquisitionCost > 0 ? (revenue - (maintenanceCost + fuelCost)) / acquisitionCost : 0;

    report.push({
      vehicleId: vehicle.id,
      regNo: vehicle.reg_no,
      name: vehicle.name,
      type: vehicle.type,
      status: vehicle.status,
      totalDistance: distance,
      fuelLiters,
      fuelCost,
      maintenanceCost,
      otherExpenses,
      operationalCost,
      revenue,
      acquisitionCost,
      fuelEfficiency: Number(fuelEfficiency.toFixed(3)),
      roi: Number(roi.toFixed(4)),
    });
  }
  return report;
}

// GET /analytics/report
router.get("/report", async (req, res) => {
  try {
    const report = await buildVehicleReport();

    const [[fleetAgg]] = await pool.query(
      "SELECT COUNT(*) AS total, SUM(status = 'On Trip') AS onTrip FROM vehicles WHERE status != 'Retired'"
    );
    const fleetUtilization =
      fleetAgg.total > 0 ? Number(((fleetAgg.onTrip / fleetAgg.total) * 100).toFixed(2)) : 0;

    res.json({ fleetUtilization, vehicles: report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to generate report." });
  }
});

// GET /analytics/export.csv
router.get("/export.csv", async (req, res) => {
  try {
    const report = await buildVehicleReport();
    const headers = [
      "Registration No",
      "Vehicle Name",
      "Type",
      "Status",
      "Total Distance (km)",
      "Fuel (L)",
      "Fuel Cost",
      "Maintenance Cost",
      "Other Expenses",
      "Operational Cost",
      "Revenue",
      "Acquisition Cost",
      "Fuel Efficiency (km/L)",
      "ROI",
    ];
    const rows = report.map((r) => [
      r.regNo,
      r.name,
      r.type,
      r.status,
      r.totalDistance,
      r.fuelLiters,
      r.fuelCost,
      r.maintenanceCost,
      r.otherExpenses,
      r.operationalCost,
      r.revenue,
      r.acquisitionCost,
      r.fuelEfficiency,
      r.roi,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=transitops_report.csv");
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to export report." });
  }
});

export default router;
