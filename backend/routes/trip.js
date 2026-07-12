import express from "express";
import pool from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

const TRIP_SELECT = `
  SELECT t.*, v.reg_no AS vehicle_reg_no, v.name AS vehicle_name,
         d.name AS driver_name, d.license_number AS driver_license_number
  FROM trips t
  JOIN vehicles v ON v.id = t.vehicle_id
  JOIN drivers d ON d.id = t.driver_id
`;

// GET /trips - list, optional ?status=
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;
    const clauses = [];
    const params = [];
    if (status) {
      clauses.push("t.status = ?");
      params.push(status);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [rows] = await pool.query(`${TRIP_SELECT} ${where} ORDER BY t.created_at DESC`, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch trips." });
  }
});

// GET /trips/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(`${TRIP_SELECT} WHERE t.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Trip not found." });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch trip." });
  }
});

// POST /trips - create a Draft trip. Fleet manager or driver role.
router.post("/", requireRole("fleet_manager", "driver"), async (req, res) => {
  try {
    const { source, destination, vehicleId, driverId, cargoWeight, plannedDistance } = req.body;

    if (!source || !destination || !vehicleId || !driverId || !cargoWeight || !plannedDistance) {
      return res.status(400).json({
        message: "source, destination, vehicleId, driverId, cargoWeight and plannedDistance are required.",
      });
    }

    const [vehicleRows] = await pool.query("SELECT * FROM vehicles WHERE id = ?", [vehicleId]);
    if (vehicleRows.length === 0) return res.status(404).json({ message: "Vehicle not found." });
    const vehicle = vehicleRows[0];

    const [driverRows] = await pool.query("SELECT * FROM drivers WHERE id = ?", [driverId]);
    if (driverRows.length === 0) return res.status(404).json({ message: "Driver not found." });
    const driver = driverRows[0];

    // --- Mandatory business rules ---
    if (vehicle.status === "Retired" || vehicle.status === "In Shop") {
      return res.status(400).json({ message: "Retired or In Shop vehicles cannot be dispatched." });
    }
    if (vehicle.status === "On Trip") {
      return res.status(400).json({ message: "This vehicle is already assigned to another trip." });
    }
    if (driver.status === "Suspended") {
      return res.status(400).json({ message: "Suspended drivers cannot be assigned to trips." });
    }
    if (new Date(driver.license_expiry_date) < new Date()) {
      return res.status(400).json({ message: "This driver's license has expired." });
    }
    if (driver.status === "On Trip") {
      return res.status(400).json({ message: "This driver is already assigned to another trip." });
    }
    if (Number(cargoWeight) > Number(vehicle.max_load_capacity)) {
      return res.status(400).json({
        message: `Cargo weight (${cargoWeight}) exceeds the vehicle's maximum load capacity (${vehicle.max_load_capacity}).`,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO trips (source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, created_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Draft')`,
      [source, destination, vehicleId, driverId, cargoWeight, plannedDistance, req.user.id]
    );

    const [rows] = await pool.query(`${TRIP_SELECT} WHERE t.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create trip." });
  }
});

// POST /trips/:id/dispatch - Draft -> Dispatched; vehicle & driver -> On Trip
router.post("/:id/dispatch", requireRole("fleet_manager", "driver"), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;

    const [tripRows] = await conn.query("SELECT * FROM trips WHERE id = ? FOR UPDATE", [id]);
    if (tripRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Trip not found." });
    }
    const trip = tripRows[0];
    if (trip.status !== "Draft") {
      await conn.rollback();
      return res.status(400).json({ message: "Only Draft trips can be dispatched." });
    }

    const [vehicleRows] = await conn.query("SELECT * FROM vehicles WHERE id = ? FOR UPDATE", [
      trip.vehicle_id,
    ]);
    const vehicle = vehicleRows[0];
    const [driverRows] = await conn.query("SELECT * FROM drivers WHERE id = ? FOR UPDATE", [
      trip.driver_id,
    ]);
    const driver = driverRows[0];

    // Re-validate rules at dispatch time, since state may have changed since Draft creation.
    if (vehicle.status !== "Available") {
      await conn.rollback();
      return res.status(400).json({ message: `Vehicle is not Available (currently ${vehicle.status}).` });
    }
    if (driver.status !== "Available") {
      await conn.rollback();
      return res.status(400).json({ message: `Driver is not Available (currently ${driver.status}).` });
    }
    if (new Date(driver.license_expiry_date) < new Date()) {
      await conn.rollback();
      return res.status(400).json({ message: "This driver's license has expired." });
    }

    await conn.query("UPDATE vehicles SET status = 'On Trip' WHERE id = ?", [vehicle.id]);
    await conn.query("UPDATE drivers SET status = 'On Trip' WHERE id = ?", [driver.id]);
    await conn.query(
      "UPDATE trips SET status = 'Dispatched', dispatched_at = NOW() WHERE id = ?",
      [id]
    );

    await conn.commit();
    const [rows] = await pool.query(`${TRIP_SELECT} WHERE t.id = ?`, [id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Failed to dispatch trip." });
  } finally {
    conn.release();
  }
});

// POST /trips/:id/complete - Dispatched -> Completed; vehicle & driver -> Available
// body: { actualDistance, fuelConsumed, fuelCost, revenue }
router.post("/:id/complete", requireRole("fleet_manager", "driver"), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;
    const { actualDistance, fuelConsumed, fuelCost, revenue } = req.body;

    if (actualDistance == null || fuelConsumed == null) {
      await conn.rollback();
      return res.status(400).json({ message: "actualDistance and fuelConsumed are required to complete a trip." });
    }

    const [tripRows] = await conn.query("SELECT * FROM trips WHERE id = ? FOR UPDATE", [id]);
    if (tripRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Trip not found." });
    }
    const trip = tripRows[0];
    if (trip.status !== "Dispatched") {
      await conn.rollback();
      return res.status(400).json({ message: "Only Dispatched trips can be completed." });
    }

    await conn.query(
      `UPDATE trips SET status = 'Completed', actual_distance = ?, fuel_consumed = ?, revenue = ?, completed_at = NOW()
       WHERE id = ?`,
      [actualDistance, fuelConsumed, revenue ?? 0, id]
    );

    // Update vehicle odometer and restore Available status
    await conn.query(
      "UPDATE vehicles SET odometer = odometer + ?, status = 'Available' WHERE id = ?",
      [actualDistance, trip.vehicle_id]
    );
    await conn.query("UPDATE drivers SET status = 'Available' WHERE id = ?", [trip.driver_id]);

    // Auto-create a fuel log entry from the trip's fuel consumption
    if (Number(fuelConsumed) > 0) {
      await conn.query(
        `INSERT INTO fuel_logs (vehicle_id, trip_id, liters, cost, log_date) VALUES (?, ?, ?, ?, CURDATE())`,
        [trip.vehicle_id, id, fuelConsumed, fuelCost ?? 0]
      );
    }

    await conn.commit();
    const [rows] = await pool.query(`${TRIP_SELECT} WHERE t.id = ?`, [id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Failed to complete trip." });
  } finally {
    conn.release();
  }
});

// POST /trips/:id/cancel - Draft or Dispatched -> Cancelled; if was Dispatched, restore vehicle/driver
router.post("/:id/cancel", requireRole("fleet_manager", "driver"), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;

    const [tripRows] = await conn.query("SELECT * FROM trips WHERE id = ? FOR UPDATE", [id]);
    if (tripRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Trip not found." });
    }
    const trip = tripRows[0];
    if (!["Draft", "Dispatched"].includes(trip.status)) {
      await conn.rollback();
      return res.status(400).json({ message: "Only Draft or Dispatched trips can be cancelled." });
    }

    if (trip.status === "Dispatched") {
      await conn.query(
        "UPDATE vehicles SET status = 'Available' WHERE id = ? AND status = 'On Trip'",
        [trip.vehicle_id]
      );
      await conn.query(
        "UPDATE drivers SET status = 'Available' WHERE id = ? AND status = 'On Trip'",
        [trip.driver_id]
      );
    }

    await conn.query("UPDATE trips SET status = 'Cancelled', cancelled_at = NOW() WHERE id = ?", [id]);

    await conn.commit();
    const [rows] = await pool.query(`${TRIP_SELECT} WHERE t.id = ?`, [id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Failed to cancel trip." });
  } finally {
    conn.release();
  }
});

export default router;
