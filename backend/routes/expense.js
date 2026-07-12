import express from "express";
import pool from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

// ---------------------- Fuel logs ----------------------

// GET /expenses/fuel - optional ?vehicleId=
router.get("/fuel", async (req, res) => {
  try {
    const { vehicleId } = req.query;
    const clauses = [];
    const params = [];
    if (vehicleId) {
      clauses.push("f.vehicle_id = ?");
      params.push(vehicleId);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT f.*, v.reg_no AS vehicle_reg_no, v.name AS vehicle_name
       FROM fuel_logs f JOIN vehicles v ON v.id = f.vehicle_id
       ${where} ORDER BY f.log_date DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch fuel logs." });
  }
});

// POST /expenses/fuel
router.post("/fuel", requireRole("fleet_manager", "financial_analyst", "driver"), async (req, res) => {
  try {
    const { vehicleId, liters, cost, logDate } = req.body;
    if (!vehicleId || !liters || !cost || !logDate) {
      return res.status(400).json({ message: "vehicleId, liters, cost and logDate are required." });
    }
    const [vehicleRows] = await pool.query("SELECT id FROM vehicles WHERE id = ?", [vehicleId]);
    if (vehicleRows.length === 0) return res.status(404).json({ message: "Vehicle not found." });

    const [result] = await pool.query(
      "INSERT INTO fuel_logs (vehicle_id, liters, cost, log_date) VALUES (?, ?, ?, ?)",
      [vehicleId, liters, cost, logDate]
    );
    const [rows] = await pool.query(
      `SELECT f.*, v.reg_no AS vehicle_reg_no, v.name AS vehicle_name
       FROM fuel_logs f JOIN vehicles v ON v.id = f.vehicle_id WHERE f.id = ?`,
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create fuel log." });
  }
});

// ---------------------- Other expenses (tolls, misc) ----------------------

// GET /expenses - optional ?vehicleId=&category=
router.get("/", async (req, res) => {
  try {
    const { vehicleId, category } = req.query;
    const clauses = [];
    const params = [];
    if (vehicleId) {
      clauses.push("e.vehicle_id = ?");
      params.push(vehicleId);
    }
    if (category) {
      clauses.push("e.category = ?");
      params.push(category);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT e.*, v.reg_no AS vehicle_reg_no, v.name AS vehicle_name
       FROM expenses e JOIN vehicles v ON v.id = e.vehicle_id
       ${where} ORDER BY e.expense_date DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch expenses." });
  }
});

// POST /expenses
router.post("/", requireRole("fleet_manager", "financial_analyst"), async (req, res) => {
  try {
    const { vehicleId, category, amount, description, expenseDate } = req.body;
    if (!vehicleId || !amount || !expenseDate) {
      return res.status(400).json({ message: "vehicleId, amount and expenseDate are required." });
    }
    const [vehicleRows] = await pool.query("SELECT id FROM vehicles WHERE id = ?", [vehicleId]);
    if (vehicleRows.length === 0) return res.status(404).json({ message: "Vehicle not found." });

    const [result] = await pool.query(
      "INSERT INTO expenses (vehicle_id, category, amount, description, expense_date) VALUES (?, ?, ?, ?, ?)",
      [vehicleId, category || "Other", amount, description || null, expenseDate]
    );
    const [rows] = await pool.query(
      `SELECT e.*, v.reg_no AS vehicle_reg_no, v.name AS vehicle_name
       FROM expenses e JOIN vehicles v ON v.id = e.vehicle_id WHERE e.id = ?`,
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create expense." });
  }
});

// GET /expenses/summary/:vehicleId - total operational cost (Fuel + Maintenance + other expenses)
router.get("/summary/:vehicleId", async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const [[fuelTotal]] = await pool.query(
      "SELECT COALESCE(SUM(cost), 0) AS total FROM fuel_logs WHERE vehicle_id = ?",
      [vehicleId]
    );
    const [[maintenanceTotal]] = await pool.query(
      "SELECT COALESCE(SUM(cost), 0) AS total FROM maintenance_logs WHERE vehicle_id = ?",
      [vehicleId]
    );
    const [[otherTotal]] = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE vehicle_id = ?",
      [vehicleId]
    );

    res.json({
      vehicleId: Number(vehicleId),
      fuelCost: Number(fuelTotal.total),
      maintenanceCost: Number(maintenanceTotal.total),
      otherExpenses: Number(otherTotal.total),
      totalOperationalCost:
        Number(fuelTotal.total) + Number(maintenanceTotal.total) + Number(otherTotal.total),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to compute expense summary." });
  }
});

export default router;
