import "dotenv/config";
import maintenanceRoutes from "./routes/maintenance.js";
import vehicleRoutes from "./routes/vehicle.js";

import express from "express";
import cors from "cors";

import analyticsRoutes from "./routes/analytics.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "TransitOps API running",
  });
});

app.use("/api/analytics", analyticsRoutes);

app.use("/api/vehicles", vehicleRoutes);
app.use("/api/maintenance", maintenanceRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
