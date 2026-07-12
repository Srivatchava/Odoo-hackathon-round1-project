-- =====================================================================
-- TransitOps - Smart Transport Operations Platform
-- MySQL schema
-- Run this once against a fresh database:
--   mysql -u root -p < schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS transitops;
USE transitops;

-- ---------------------------------------------------------------------
-- Users & RBAC
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('fleet_manager', 'driver', 'safety_officer', 'financial_analyst') NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- Vehicles
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reg_no VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  type VARCHAR(40) NOT NULL,
  max_load_capacity DECIMAL(10, 2) NOT NULL,
  odometer DECIMAL(12, 2) NOT NULL DEFAULT 0,
  acquisition_cost DECIMAL(14, 2) NOT NULL DEFAULT 0,
  region VARCHAR(80) DEFAULT NULL,
  status ENUM('Available', 'On Trip', 'In Shop', 'Retired') NOT NULL DEFAULT 'Available',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- Drivers
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS drivers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  license_number VARCHAR(40) NOT NULL UNIQUE,
  license_category VARCHAR(20) NOT NULL,
  license_expiry_date DATE NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  safety_score DECIMAL(5, 2) NOT NULL DEFAULT 100,
  status ENUM('Available', 'On Trip', 'Off Duty', 'Suspended') NOT NULL DEFAULT 'Available',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- Trips
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  source VARCHAR(120) NOT NULL,
  destination VARCHAR(120) NOT NULL,
  vehicle_id INT NOT NULL,
  driver_id INT NOT NULL,
  cargo_weight DECIMAL(10, 2) NOT NULL,
  planned_distance DECIMAL(10, 2) NOT NULL,
  actual_distance DECIMAL(10, 2) DEFAULT NULL,
  fuel_consumed DECIMAL(10, 2) DEFAULT NULL,
  revenue DECIMAL(14, 2) DEFAULT 0,
  status ENUM('Draft', 'Dispatched', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Draft',
  created_by INT DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  dispatched_at DATETIME DEFAULT NULL,
  completed_at DATETIME DEFAULT NULL,
  cancelled_at DATETIME DEFAULT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (driver_id) REFERENCES drivers(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- ---------------------------------------------------------------------
-- Maintenance logs
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  maintenance_type VARCHAR(80) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status ENUM('Active', 'Closed') NOT NULL DEFAULT 'Active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  closed_at DATETIME DEFAULT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

-- ---------------------------------------------------------------------
-- Fuel logs
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fuel_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  trip_id INT DEFAULT NULL,
  liters DECIMAL(10, 2) NOT NULL,
  cost DECIMAL(12, 2) NOT NULL,
  log_date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (trip_id) REFERENCES trips(id)
);

-- ---------------------------------------------------------------------
-- Other expenses (tolls, maintenance, misc)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  category ENUM('Toll', 'Maintenance', 'Other') NOT NULL DEFAULT 'Other',
  amount DECIMAL(12, 2) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  expense_date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_drivers_status ON drivers(status);
CREATE INDEX idx_maintenance_vehicle ON maintenance_logs(vehicle_id);
CREATE INDEX idx_fuel_vehicle ON fuel_logs(vehicle_id);
CREATE INDEX idx_expenses_vehicle ON expenses(vehicle_id);
