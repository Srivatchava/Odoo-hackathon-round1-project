import express from "express";

import {
  getMaintenanceRecords,
  getMaintenanceSummary,
  createMaintenance,
  completeMaintenance,
  deleteMaintenance,
} from "../services/maintenance.service.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const records = await getMaintenanceRecords({
      search: req.query.search,
      status: req.query.status,
      type: req.query.type,
    });

    res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch maintenance records",
    });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const summary = await getMaintenanceSummary();

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch maintenance summary",
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const maintenance = await createMaintenance(req.body);

    res.status(201).json({
      success: true,
      data: maintenance,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to schedule maintenance",
    });
  }
});

router.patch("/:id/complete", async (req, res) => {
  try {
    const maintenance = await completeMaintenance(req.params.id);

    res.json({
      success: true,
      data: maintenance,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to complete maintenance",
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await deleteMaintenance(req.params.id);

    res.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete maintenance",
    });
  }
});

export default router;
