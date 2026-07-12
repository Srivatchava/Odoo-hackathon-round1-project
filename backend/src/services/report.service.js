import PDFDocument from "pdfkit";
import { getAnalytics } from "./analytics.service.js";

const COLORS = {
  primary: "#2563EB",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  text: "#0F172A",
  secondary: "#64748B",
  border: "#E2E8F0",
  background: "#F8FAFC",
  white: "#FFFFFF",
};

const formatCurrency = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;

function title(doc, text, subtitle) {
  doc.fillColor(COLORS.text).fontSize(20).font("Helvetica-Bold").text(text);

  if (subtitle) {
    doc
      .moveDown(0.3)
      .fontSize(9)
      .font("Helvetica")
      .fillColor(COLORS.secondary)
      .text(subtitle);
  }

  doc.moveDown(1);
}

function sectionTitle(doc, text) {
  checkPage(doc, 80);

  const y = doc.y;

  doc
    .font("Helvetica-Bold")
    .fontSize(14)
    .fillColor(COLORS.text)
    .text(text, 60, y, {
      width: 475,
      lineBreak: false,
    });

  doc.y = y + 28;
}

function checkPage(doc, requiredHeight = 150) {
  const pageBottom = doc.page.height - 75;

  if (doc.y + requiredHeight > pageBottom) {
    doc.addPage();

    doc.x = 60;
    doc.y = 60;
  }
}

function metricCard(doc, x, y, width, label, value) {
  doc
    .roundedRect(x, y, width, 65, 10)
    .fillAndStroke(COLORS.background, COLORS.border);

  doc
    .fillColor(COLORS.secondary)
    .font("Helvetica")
    .fontSize(8)
    .text(label, x + 12, y + 12);

  doc
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .fontSize(15)
    .text(String(value), x + 12, y + 31);
}

function drawBarChart(doc, data, options = {}) {
  const { labelKey, valueKey, width = 475, maxBars = 8 } = options;

  const chartData = data.slice(0, maxBars);

  const rowHeight = 26;
  const height = chartData.length * rowHeight;

  checkPage(doc, height + 40);

  const x = 60;
  const y = doc.y;

  const labelWidth = 115;
  const chartWidth = width - labelWidth - 35;

  const maxValue = Math.max(
    ...chartData.map((item) => Number(item[valueKey] || 0)),
    1,
  );

  chartData.forEach((item, index) => {
    const rowY = y + index * rowHeight;
    const value = Number(item[valueKey] || 0);

    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(COLORS.secondary)
      .text(String(item[labelKey]), x, rowY + 4, {
        width: labelWidth - 10,
        lineBreak: false,
      });

    doc
      .roundedRect(x + labelWidth, rowY, chartWidth, 15, 5)
      .fill(COLORS.background);

    const barWidth = Math.max((value / maxValue) * chartWidth, 1);

    doc.roundedRect(x + labelWidth, rowY, barWidth, 15, 5).fill(COLORS.primary);

    doc
      .font("Helvetica-Bold")
      .fontSize(7)
      .fillColor(COLORS.text)
      .text(String(value), x + labelWidth + chartWidth + 8, rowY + 4, {
        width: 25,
        lineBreak: false,
      });
  });

  doc.y = y + height + 15;
}

function drawLineChart(doc, data, options = {}) {
  const {
    valueKey,
    secondaryValueKey,
    labelKey,
    width = 475,
    height = 170,
  } = options;

  checkPage(doc, height + 50);

  const x = 60;
  const y = doc.y;

  const values = data.flatMap((item) => [
    Number(item[valueKey] || 0),
    secondaryValueKey ? Number(item[secondaryValueKey] || 0) : 0,
  ]);

  const maxValue = Math.max(...values, 1);

  doc
    .roundedRect(x, y, width, height, 8)
    .fillAndStroke(COLORS.white, COLORS.border);

  for (let i = 1; i < 5; i++) {
    const lineY = y + (height / 5) * i;

    doc
      .moveTo(x, lineY)
      .lineTo(x + width, lineY)
      .strokeColor(COLORS.border)
      .lineWidth(0.5)
      .stroke();
  }

  const drawSeries = (key, color) => {
    if (!key || !data.length) return;

    data.forEach((item, index) => {
      const pointX =
        data.length === 1
          ? x + width / 2
          : x + (index / (data.length - 1)) * width;

      const pointY =
        y + height - 15 - (Number(item[key] || 0) / maxValue) * (height - 30);

      if (index === 0) {
        doc.moveTo(pointX, pointY);
      } else {
        doc.lineTo(pointX, pointY);
      }
    });

    doc.strokeColor(color).lineWidth(2).stroke();
  };

  drawSeries(valueKey, COLORS.primary);
  drawSeries(secondaryValueKey, COLORS.warning);

  data.forEach((item, index) => {
    const pointX =
      data.length === 1
        ? x + width / 2
        : x + (index / (data.length - 1)) * width;

    doc
      .font("Helvetica")
      .fontSize(6)
      .fillColor(COLORS.secondary)
      .text(String(item[labelKey]), pointX - 20, y + height + 7, {
        width: 40,
        align: "center",
        lineBreak: false,
      });
  });

  doc.y = y + height + 30;
}
function drawExpenseBreakdown(doc, data) {
  checkPage(doc, 160);

  data.forEach((item) => {
    const y = doc.y;

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLORS.text)
      .text(item.name, 60, y);

    doc.font("Helvetica-Bold").text(`${item.value}%`, 440, y, {
      width: 80,
      align: "right",
    });

    doc.roundedRect(60, y + 16, 460, 7, 3).fill(COLORS.background);

    doc
      .roundedRect(60, y + 16, 460 * (item.value / 100), 7, 3)
      .fill(COLORS.primary);

    doc.y = y + 35;
  });
}

function drawTable(doc, headers, rows, widths) {
  checkPage(doc, 100);

  const startX = 60;
  let y = doc.y;

  doc.rect(startX, y, 475, 26).fill(COLORS.background);

  let x = startX;

  headers.forEach((header, index) => {
    doc
      .font("Helvetica-Bold")
      .fontSize(7)
      .fillColor(COLORS.secondary)
      .text(header, x + 6, y + 9, {
        width: widths[index] - 10,
      });

    x += widths[index];
  });

  y += 26;

  rows.forEach((row) => {
    if (y > doc.page.height - 70) {
      doc.addPage();
      y = 60;
    }

    x = startX;

    row.forEach((value, index) => {
      doc
        .font("Helvetica")
        .fontSize(7)
        .fillColor(COLORS.text)
        .text(String(value), x + 6, y + 9, {
          width: widths[index] - 10,
        });

      x += widths[index];
    });

    doc
      .moveTo(startX, y + 27)
      .lineTo(startX + 475, y + 27)
      .strokeColor(COLORS.border)
      .lineWidth(0.5)
      .stroke();

    y += 28;
  });

  doc.y = y + 15;
}

export async function generateAnalyticsReport(config) {
  const days = Number(config.days);

  const metrics = config.metrics ?? [];

  const reportType = config.reportType ?? "Complete Operations Report";

  const analytics = await getAnalytics(days);

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);
  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const doc = new PDFDocument({
    size: "A4",
    margins: {
      top: 60,
      bottom: 70,
      left: 60,
      right: 60,
    },
    bufferPages: true,
  });

  const chunks = [];

  doc.on("data", (chunk) => chunks.push(chunk));

  const pdfPromise = new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    doc.on("error", reject);
  });

  // COVER

  doc
    .fillColor(COLORS.primary)
    .font("Helvetica-Bold")
    .fontSize(26)
    .text("TransitOps");

  doc.moveDown(2);

  doc.fillColor(COLORS.text).fontSize(28).text(reportType);

  doc.moveDown(0.5);

  doc
    .font("Helvetica")
    .fontSize(11)
    .fillColor(COLORS.secondary)
    .text(`Operational analytics for the last ${days} days`);

  doc.moveDown(3);

  doc.roundedRect(60, doc.y, 475, 100, 16).fill(COLORS.background);

  const infoY = doc.y + 22;

  doc.fillColor(COLORS.secondary).fontSize(9).text("REPORT PERIOD", 80, infoY);

  doc
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .fontSize(13)
    .text(`${formatDate(startDate)} - ${formatDate(endDate)}`, 80, infoY + 18);

  doc
    .fillColor(COLORS.secondary)
    .font("Helvetica")
    .fontSize(9)
    .text("GENERATED ON", 310, infoY);

  doc
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .fontSize(13)
    .text(new Date().toLocaleDateString("en-IN"), 310, infoY + 18);

  doc.addPage();

  // SUMMARY

  if (metrics.includes("summary")) {
    title(
      doc,
      "Executive Summary",
      `Key operational metrics across the last ${days} days`,
    );

    const summary = analytics.summary;

    const cards = [
      ["Total Trips", summary.totalTrips],
      ["Total Distance", `${summary.totalDistance.toLocaleString("en-IN")} km`],
      ["Fleet Utilization", `${summary.fleetUtilization}%`],
      ["Total Expenses", formatCurrency(summary.totalExpenses)],
      ["Cost / KM", formatCurrency(summary.costPerKm)],
    ];

    cards.forEach((card, index) => {
      const width = 145;
      const gap = 15;

      const column = index % 3;
      const row = Math.floor(index / 3);

      metricCard(
        doc,
        60 + column * (width + gap),
        130 + row * 80,
        width,
        card[0],
        card[1],
      );
    });

    doc.y = 310;
  }

  // TRIPS

  if (metrics.includes("trips")) {
    sectionTitle(doc, "Trip Performance");

    drawLineChart(doc, analytics.tripPerformance, {
      labelKey: "week",
      valueKey: "completed",
      secondaryValueKey: "delayed",
    });

    doc.fontSize(8).fillColor(COLORS.primary).text("Blue - Completed Trips");

    doc.fillColor(COLORS.warning).text("Orange - Delayed Trips");

    doc.moveDown(2);
  }

  // FLEET

  if (metrics.includes("fleet")) {
    sectionTitle(doc, "Fleet Utilization");

    drawBarChart(doc, analytics.fleetUtilization, {
      labelKey: "name",
      valueKey: "value",
    });
  }

  // EXPENSES

  if (metrics.includes("expenses")) {
    checkPage(doc, 280);

    sectionTitle(doc, "Expense Analysis");

    drawLineChart(doc, analytics.expenseTrend, {
      labelKey: "month",
      valueKey: "expenses",
    });

    doc.y += 10;

    sectionTitle(doc, "Expense Distribution");

    drawExpenseBreakdown(doc, analytics.expenseBreakdown);

    doc.y += 15;
  }

  // FUEL

  if (metrics.includes("fuel")) {
    sectionTitle(doc, "Fuel Efficiency Analytics");

    const fuel = analytics.fuelEfficiency;

    const y = doc.y;

    metricCard(
      doc,
      60,
      y,
      145,
      "Average Mileage",
      `${fuel.averageMileage} KM/L`,
    );

    metricCard(
      doc,
      220,
      y,
      145,
      "Fuel Consumed",
      `${Math.round(fuel.totalFuelConsumed).toLocaleString("en-IN")} L`,
    );

    metricCard(
      doc,
      380,
      y,
      145,
      "Fuel Cost",
      formatCurrency(fuel.totalFuelCost),
    );

    doc.y = y + 90;

    drawTable(
      doc,
      ["Vehicle", "Mileage", "Fuel Cost"],
      fuel.vehicles.map((vehicle) => [
        vehicle.vehicle,
        `${vehicle.mileage} KM/L`,
        formatCurrency(vehicle.fuelCost),
      ]),
      [190, 130, 155],
    );
  }

  // VEHICLE PERFORMANCE

  if (metrics.includes("fleet")) {
    checkPage(doc, 340);

    sectionTitle(doc, "Vehicle Performance Ranking");

    drawBarChart(doc, analytics.vehiclePerformance, {
      labelKey: "vehicle",
      valueKey: "score",
      maxBars: 10,
    });

    doc.y += 15;
  }

  // INSIGHTS

  if (metrics.includes("insights")) {
    sectionTitle(doc, "Operational Insights");

    const insights = buildInsights(analytics);

    insights.forEach((insight, index) => {
      checkPage(doc, 70);

      const y = doc.y;

      doc
        .roundedRect(60, y, 475, 60, 10)
        .fill(insight.type === "warning" ? "#FFF7ED" : "#F0FDF4");

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor(COLORS.text)
        .text(`${index + 1}. ${insight.title}`, 75, y + 12);

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(COLORS.secondary)
        .text(insight.description, 75, y + 29, {
          width: 430,
        });

      doc.y = y + 72;
    });
  }

  // PAGE NUMBERS

  const range = doc.bufferedPageRange();

  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);

    const footerY = doc.page.height - 40;

    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor(COLORS.secondary)
      .text(`TransiOps Analytics Report  |  Page ${i + 1}`, 60, footerY, {
        width: 475,
        align: "center",
        lineBreak: false,
      });
  }

  doc.end();

  return pdfPromise;
}

function buildInsights(analytics) {
  const insights = [];

  const lowestMileage = analytics.fuelEfficiency.vehicles
    .slice()
    .sort((a, b) => a.mileage - b.mileage)[0];

  if (lowestMileage) {
    insights.push({
      type: "warning",
      title: "Low fuel efficiency detected",
      description: `${lowestMileage.vehicle} recorded ${lowestMileage.mileage} KM/L and should be inspected for fuel or engine inefficiency.`,
    });
  }

  if (analytics.summary.fleetUtilization < 60) {
    insights.push({
      type: "warning",
      title: "Low fleet utilization",
      description: `Current fleet utilization is ${analytics.summary.fleetUtilization}%. Review vehicle allocation and dispatch planning.`,
    });
  } else {
    insights.push({
      type: "success",
      title: "Healthy fleet utilization",
      description: `Fleet utilization is currently ${analytics.summary.fleetUtilization}%, indicating effective asset deployment.`,
    });
  }

  const delayedTrips = analytics.tripPerformance.reduce(
    (sum, item) => sum + item.delayed,
    0,
  );

  if (delayedTrips > 0) {
    insights.push({
      type: "warning",
      title: "Trip delays require attention",
      description: `${delayedTrips} delayed trips were identified during the reporting period. Route and scheduling patterns should be reviewed.`,
    });
  }

  return insights;
}
