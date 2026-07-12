import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoute from "./routes/auth.js";
import vehicleRoute from "./routes/vehicle.js";
import driverRoute from "./routes/driver.js";
import tripRoute from "./routes/trip.js";
import maintenanceRoute from "./routes/maintenance.js";
import expenseRoute from "./routes/expense.js";
import dashboardRoute from "./routes/dashboard.js";
import analyticsRoute from "./routes/analytics.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

app.use("/auth", authRoute);
app.use("/vehicles", vehicleRoute);
app.use("/drivers", driverRoute);
app.use("/trips", tripRoute);
app.use("/maintenance", maintenanceRoute);
app.use("/expenses", expenseRoute);
app.use("/dashboard", dashboardRoute);
app.use("/analytics", analyticsRoute);

app.get("/", (req, res) => {
  res.send("TransitOps API is running.");
});

// Fallback error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

app.listen(PORT, () => {
  console.log(`TransitOps API listening on port ${PORT}`);
});
