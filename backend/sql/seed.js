// Populates the database with one demo user per role plus a handful of
// vehicles, drivers, and a sample trip so the app is usable immediately.
//
// Run with: npm run seed   (after schema.sql has been applied)

import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import pool from "../config/db.js";

dotenv.config();

async function seed() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const users = [
    ["Farah Fleet", "fleetmanager@transitops.com", "fleet_manager"],
    ["Dev Driver", "driver@transitops.com", "driver"],
    ["Sana Safety", "safety@transitops.com", "safety_officer"],
    ["Rahul Finance", "finance@transitops.com", "financial_analyst"],
  ];

  for (const [name, email, role] of users) {
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length === 0) {
      await pool.query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        [name, email, passwordHash, role]
      );
      console.log(`Created user ${email} / Password123!`);
    }
  }

  const vehicles = [
    ["TS09AB1234", "Tata Prima 5530", "Truck", 30000, 185230, 4200000, "Hyderabad"],
    ["AP28CD9012", "Ashok Leyland 4825", "Trailer", 40000, 322810, 5850000, "Vijayawada"],
    ["MH12GH3456", "Eicher Pro 3015", "LCV", 7000, 91200, 1875000, "Pune"],
  ];
  const vehicleIds = [];
  for (const [regNo, name, type, cap, odo, cost, region] of vehicles) {
    const [existing] = await pool.query("SELECT id FROM vehicles WHERE reg_no = ?", [regNo]);
    if (existing.length === 0) {
      const [result] = await pool.query(
        `INSERT INTO vehicles (reg_no, name, type, max_load_capacity, odometer, acquisition_cost, region, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Available')`,
        [regNo, name, type, cap, odo, cost, region]
      );
      vehicleIds.push(result.insertId);
    } else {
      vehicleIds.push(existing[0].id);
    }
  }

  const drivers = [
    ["Alex Kumar", "DL-0420110012345", "LMV", "2027-06-30", "9876543210", 92],
    ["Priya Rao", "DL-0420110067890", "HMV", "2026-12-15", "9876500000", 88],
  ];
  for (const [name, licenseNumber, cat, expiry, contact, score] of drivers) {
    const [existing] = await pool.query("SELECT id FROM drivers WHERE license_number = ?", [
      licenseNumber,
    ]);
    if (existing.length === 0) {
      await pool.query(
        `INSERT INTO drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Available')`,
        [name, licenseNumber, cat, expiry, contact, score]
      );
    }
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
