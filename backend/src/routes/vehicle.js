import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      select: {
        id: true,
        registrationNumber: true,
        manufacturer: true,
        model: true,
        vehicleType: true,
        status: true,
      },

      orderBy: {
        registrationNumber: "asc",
      },
    });

    res.json({
      success: true,
      data: vehicles,
    });
  } catch (error) {
    console.error("Vehicle fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch vehicles",
    });
  }
});

export default router;
