import express from "express";
import pool from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

const STATUS_VALUES = ["Available", "On Trip", "In Shop", "Retired"];
const REG_NO_REGEX = /^[A-Z0-9-]{4,20}$/i;

router.use(authenticate);

// GET /vehicles - list, with optional filters ?type=&status=&region=&search=
router.get("/", async (req, res) => {
  try {
    const { type, status, region, search } = req.query;
    const clauses = [];
    const params = [];

    if (type) {
      clauses.push("type = ?");
      params.push(type);
    }
    if (status) {
      clauses.push("status = ?");
      params.push(status);
    }
    if (region) {
      clauses.push("region = ?");
      params.push(region);
    }
    if (search) {
      clauses.push("(reg_no LIKE ? OR name LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT * FROM vehicles ${where} ORDER BY created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch vehicles." });
  }
});

// GET /vehicles/available - vehicles eligible for dispatch (not Retired/In Shop/On Trip)
router.get("/available", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM vehicles WHERE status = 'Available' ORDER BY reg_no"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch available vehicles." });
  }
});

// GET /vehicles/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM vehicles WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Vehicle not found." });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch vehicle." });
  }
});

// POST /vehicles - fleet manager only
router.post("/", requireRole("fleet_manager"), async (req, res) => {
  try {
    const { regNo, name, type, maxLoadCapacity, odometer, acquisitionCost, region, status } =
      req.body;

    if (!regNo || !name || !type || !maxLoadCapacity) {
      return res
        .status(400)
        .json({ message: "regNo, name, type and maxLoadCapacity are required." });
    }
    if (!REG_NO_REGEX.test(regNo)) {
      return res.status(400).json({ message: "Invalid registration number format." });
    }
    const finalStatus = status || "Available";
    if (!STATUS_VALUES.includes(finalStatus)) {
      return res.status(400).json({ message: `status must be one of ${STATUS_VALUES.join(", ")}` });
    }

    const [existing] = await pool.query("SELECT id FROM vehicles WHERE reg_no = ?", [regNo]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "A vehicle with this registration number already exists." });
    }

    const [result] = await pool.query(
      `INSERT INTO vehicles (reg_no, name, type, max_load_capacity, odometer, acquisition_cost, region, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [regNo, name, type, maxLoadCapacity, odometer || 0, acquisitionCost || 0, region || null, finalStatus]
    );

    const [rows] = await pool.query("SELECT * FROM vehicles WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create vehicle." });
  }
});

// PUT /vehicles/:id - fleet manager only
router.put("/:id", requireRole("fleet_manager"), async (req, res) => {
  try {
    const { id } = req.params;
    const { regNo, name, type, maxLoadCapacity, odometer, acquisitionCost, region, status } =
      req.body;

    const [existingRows] = await pool.query("SELECT * FROM vehicles WHERE id = ?", [id]);
    if (existingRows.length === 0) return res.status(404).json({ message: "Vehicle not found." });

    if (regNo) {
      const [dupe] = await pool.query("SELECT id FROM vehicles WHERE reg_no = ? AND id != ?", [
        regNo,
        id,
      ]);
      if (dupe.length > 0) {
        return res.status(409).json({ message: "A vehicle with this registration number already exists." });
      }
    }
    if (status && !STATUS_VALUES.includes(status)) {
      return res.status(400).json({ message: `status must be one of ${STATUS_VALUES.join(", ")}` });
    }

    const current = existingRows[0];
    await pool.query(
      `UPDATE vehicles SET reg_no = ?, name = ?, type = ?, max_load_capacity = ?, odometer = ?,
       acquisition_cost = ?, region = ?, status = ? WHERE id = ?`,
      [
        regNo ?? current.reg_no,
        name ?? current.name,
        type ?? current.type,
        maxLoadCapacity ?? current.max_load_capacity,
        odometer ?? current.odometer,
        acquisitionCost ?? current.acquisition_cost,
        region ?? current.region,
        status ?? current.status,
        id,
      ]
    );

    const [rows] = await pool.query("SELECT * FROM vehicles WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update vehicle." });
  }
});

// DELETE /vehicles/:id - fleet manager only (blocked if vehicle has trips/logs; retire instead)
router.delete("/:id", requireRole("fleet_manager"), async (req, res) => {
  try {
    const { id } = req.params;
    const [tripRows] = await pool.query("SELECT id FROM trips WHERE vehicle_id = ? LIMIT 1", [id]);
    if (tripRows.length > 0) {
      return res.status(409).json({
        message: "This vehicle has trip history and cannot be deleted. Set its status to Retired instead.",
      });
    }
    const [result] = await pool.query("DELETE FROM vehicles WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Vehicle not found." });
    res.json({ message: "Vehicle deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete vehicle." });
  }
});

export default router;
