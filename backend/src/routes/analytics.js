import express from "express";
import { getAnalytics } from "../services/analytics.service.js";
import { generateAnalyticsReport } from "../services/report.service.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 365);

    const analytics = await getAnalytics(days);

    res.json({
      success: true,
      period: {
        days,
      },
      data: analytics,
    });
  } catch (error) {
    console.error("Analytics error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
});

// post requiest to generate report
router.post("/generate-report", async (req, res) => {
  try {
    const { reportType, days, metrics = [] } = req.body;

    const selectedDays = Math.min(Math.max(Number(days) || 30, 1), 365);

    if (!Array.isArray(metrics) || metrics.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Select at least one report metric",
      });
    }

    const pdf = await generateAnalyticsReport({
      reportType,
      days: selectedDays,
      metrics,
    });

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="transiops-${selectedDays}-day-report.pdf"`,
    );

    res.send(pdf);
  } catch (error) {
    console.error("Report generation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate report",
    });
  }
});

export default router;
