import express from "express";
import pool from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

const STATUS_VALUES = ["Available", "On Trip", "Off Duty", "Suspended"];

router.use(authenticate);

// GET /drivers - list, with optional filters ?status=&search=
router.get("/", async (req, res) => {
  try {
    const { status, search } = req.query;
    const clauses = [];
    const params = [];

    if (status) {
      clauses.push("status = ?");
      params.push(status);
    }
    if (search) {
      clauses.push("(name LIKE ? OR license_number LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT * FROM drivers ${where} ORDER BY created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch drivers." });
  }
});

// GET /drivers/available - drivers eligible for dispatch (Available status, license not expired)
router.get("/available", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM drivers WHERE status = 'Available' AND license_expiry_date >= CURDATE() ORDER BY name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch available drivers." });
  }
});

// GET /drivers/alerts/expiring - licenses expiring within 30 days or already expired
router.get("/alerts/expiring", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM drivers
       WHERE license_expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY license_expiry_date ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch license alerts." });
  }
});

// GET /drivers/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM drivers WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Driver not found." });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch driver." });
  }
});

// POST /drivers - fleet manager or safety officer
router.post("/", requireRole("fleet_manager", "safety_officer"), async (req, res) => {
  try {
    const { name, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore, status } =
      req.body;

    if (!name || !licenseNumber || !licenseCategory || !licenseExpiryDate || !contactNumber) {
      return res.status(400).json({
        message: "name, licenseNumber, licenseCategory, licenseExpiryDate and contactNumber are required.",
      });
    }
    const finalStatus = status || "Available";
    if (!STATUS_VALUES.includes(finalStatus)) {
      return res.status(400).json({ message: `status must be one of ${STATUS_VALUES.join(", ")}` });
    }

    const [existing] = await pool.query("SELECT id FROM drivers WHERE license_number = ?", [
      licenseNumber,
    ]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "A driver with this license number already exists." });
    }

    const [result] = await pool.query(
      `INSERT INTO drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore ?? 100, finalStatus]
    );

    const [rows] = await pool.query("SELECT * FROM drivers WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create driver." });
  }
});

// PUT /drivers/:id - fleet manager or safety officer
router.put("/:id", requireRole("fleet_manager", "safety_officer"), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore, status } =
      req.body;

    const [existingRows] = await pool.query("SELECT * FROM drivers WHERE id = ?", [id]);
    if (existingRows.length === 0) return res.status(404).json({ message: "Driver not found." });

    if (licenseNumber) {
      const [dupe] = await pool.query("SELECT id FROM drivers WHERE license_number = ? AND id != ?", [
        licenseNumber,
        id,
      ]);
      if (dupe.length > 0) {
        return res.status(409).json({ message: "A driver with this license number already exists." });
      }
    }
    if (status && !STATUS_VALUES.includes(status)) {
      return res.status(400).json({ message: `status must be one of ${STATUS_VALUES.join(", ")}` });
    }

    const current = existingRows[0];
    await pool.query(
      `UPDATE drivers SET name = ?, license_number = ?, license_category = ?, license_expiry_date = ?,
       contact_number = ?, safety_score = ?, status = ? WHERE id = ?`,
      [
        name ?? current.name,
        licenseNumber ?? current.license_number,
        licenseCategory ?? current.license_category,
        licenseExpiryDate ?? current.license_expiry_date,
        contactNumber ?? current.contact_number,
        safetyScore ?? current.safety_score,
        status ?? current.status,
        id,
      ]
    );

    const [rows] = await pool.query("SELECT * FROM drivers WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update driver." });
  }
});

// DELETE /drivers/:id - fleet manager or safety officer (blocked if driver has trip history)
router.delete("/:id", requireRole("fleet_manager", "safety_officer"), async (req, res) => {
  try {
    const { id } = req.params;
    const [tripRows] = await pool.query("SELECT id FROM trips WHERE driver_id = ? LIMIT 1", [id]);
    if (tripRows.length > 0) {
      return res.status(409).json({
        message: "This driver has trip history and cannot be deleted. Set status to Suspended or Off Duty instead.",
      });
    }
    const [result] = await pool.query("DELETE FROM drivers WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Driver not found." });
    res.json({ message: "Driver deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete driver." });
  }
});

export default router;
