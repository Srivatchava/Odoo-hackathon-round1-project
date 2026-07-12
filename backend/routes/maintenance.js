import express from "express";
import pool from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

const MAINT_SELECT = `
  SELECT m.*, v.reg_no AS vehicle_reg_no, v.name AS vehicle_name
  FROM maintenance_logs m
  JOIN vehicles v ON v.id = m.vehicle_id
`;

// GET /maintenance - optional ?status=&vehicleId=
router.get("/", async (req, res) => {
  try {
    const { status, vehicleId } = req.query;
    const clauses = [];
    const params = [];
    if (status) {
      clauses.push("m.status = ?");
      params.push(status);
    }
    if (vehicleId) {
      clauses.push("m.vehicle_id = ?");
      params.push(vehicleId);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [rows] = await pool.query(`${MAINT_SELECT} ${where} ORDER BY m.created_at DESC`, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch maintenance records." });
  }
});

// POST /maintenance - create a record; automatically sets vehicle to In Shop
router.post("/", requireRole("fleet_manager"), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { vehicleId, maintenanceType, description, cost } = req.body;

    if (!vehicleId || !maintenanceType) {
      await conn.rollback();
      return res.status(400).json({ message: "vehicleId and maintenanceType are required." });
    }

    const [vehicleRows] = await conn.query("SELECT * FROM vehicles WHERE id = ? FOR UPDATE", [
      vehicleId,
    ]);
    if (vehicleRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Vehicle not found." });
    }
    const vehicle = vehicleRows[0];
    if (vehicle.status === "On Trip") {
      await conn.rollback();
      return res.status(400).json({ message: "Vehicle currently On Trip cannot be sent to maintenance." });
    }
    if (vehicle.status === "Retired") {
      await conn.rollback();
      return res.status(400).json({ message: "Retired vehicles cannot be sent to maintenance." });
    }

    const [result] = await conn.query(
      `INSERT INTO maintenance_logs (vehicle_id, maintenance_type, description, cost, status)
       VALUES (?, ?, ?, ?, 'Active')`,
      [vehicleId, maintenanceType, description || null, cost || 0]
    );

    await conn.query("UPDATE vehicles SET status = 'In Shop' WHERE id = ?", [vehicleId]);

    await conn.commit();
    const [rows] = await pool.query(`${MAINT_SELECT} WHERE m.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Failed to create maintenance record." });
  } finally {
    conn.release();
  }
});

// POST /maintenance/:id/close - Active -> Closed; restores vehicle to Available (unless Retired)
router.post("/:id/close", requireRole("fleet_manager"), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;
    const { cost } = req.body;

    const [recordRows] = await conn.query("SELECT * FROM maintenance_logs WHERE id = ? FOR UPDATE", [
      id,
    ]);
    if (recordRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Maintenance record not found." });
    }
    const record = recordRows[0];
    if (record.status !== "Active") {
      await conn.rollback();
      return res.status(400).json({ message: "Only Active maintenance records can be closed." });
    }

    await conn.query(
      "UPDATE maintenance_logs SET status = 'Closed', closed_at = NOW(), cost = ? WHERE id = ?",
      [cost ?? record.cost, id]
    );

    const [vehicleRows] = await conn.query("SELECT * FROM vehicles WHERE id = ? FOR UPDATE", [
      record.vehicle_id,
    ]);
    const vehicle = vehicleRows[0];
    if (vehicle.status !== "Retired") {
      await conn.query("UPDATE vehicles SET status = 'Available' WHERE id = ?", [vehicle.id]);
    }

    await conn.commit();
    const [rows] = await pool.query(`${MAINT_SELECT} WHERE m.id = ?`, [id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Failed to close maintenance record." });
  } finally {
    conn.release();
  }
});

export default router;
