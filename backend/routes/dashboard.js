import express from "express";
import pool from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

// GET /dashboard/kpis - optional ?type=&region= filters applied to vehicle-based KPIs
router.get("/kpis", async (req, res) => {
  try {
    const { type, region } = req.query;
    const clauses = [];
    const params = [];
    if (type) {
      clauses.push("type = ?");
      params.push(type);
    }
    if (region) {
      clauses.push("region = ?");
      params.push(region);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

    const [[activeVehicles]] = await pool.query(
      `SELECT COUNT(*) AS count FROM vehicles ${where ? where + " AND status != 'Retired'" : "WHERE status != 'Retired'"}`,
      params
    );
    const [[availableVehicles]] = await pool.query(
      `SELECT COUNT(*) AS count FROM vehicles ${where ? where + " AND status = 'Available'" : "WHERE status = 'Available'"}`,
      params
    );
    const [[inMaintenance]] = await pool.query(
      `SELECT COUNT(*) AS count FROM vehicles ${where ? where + " AND status = 'In Shop'" : "WHERE status = 'In Shop'"}`,
      params
    );
    const [[onTripVehicles]] = await pool.query(
      `SELECT COUNT(*) AS count FROM vehicles ${where ? where + " AND status = 'On Trip'" : "WHERE status = 'On Trip'"}`,
      params
    );
    const [[activeTrips]] = await pool.query(
      "SELECT COUNT(*) AS count FROM trips WHERE status = 'Dispatched'"
    );
    const [[pendingTrips]] = await pool.query(
      "SELECT COUNT(*) AS count FROM trips WHERE status = 'Draft'"
    );
    const [[driversOnDuty]] = await pool.query(
      "SELECT COUNT(*) AS count FROM drivers WHERE status = 'On Trip'"
    );

    const fleetUtilization =
      activeVehicles.count > 0 ? (onTripVehicles.count / activeVehicles.count) * 100 : 0;

    res.json({
      activeVehicles: activeVehicles.count,
      availableVehicles: availableVehicles.count,
      vehiclesInMaintenance: inMaintenance.count,
      activeTrips: activeTrips.count,
      pendingTrips: pendingTrips.count,
      driversOnDuty: driversOnDuty.count,
      fleetUtilization: Number(fleetUtilization.toFixed(2)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to compute dashboard KPIs." });
  }
});

// GET /dashboard/filters - distinct values for filter dropdowns
router.get("/filters", async (req, res) => {
  try {
    const [types] = await pool.query(
      "SELECT DISTINCT type FROM vehicles WHERE type IS NOT NULL ORDER BY type"
    );
    const [regions] = await pool.query(
      "SELECT DISTINCT region FROM vehicles WHERE region IS NOT NULL ORDER BY region"
    );
    res.json({
      types: types.map((t) => t.type),
      regions: regions.map((r) => r.region),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch filter options." });
  }
});

export default router;
