import prisma from "../lib/prisma.js";

const toNumber = (value) => Number(value || 0);

function getStartDate(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export async function getAnalytics(days = 30) {
  const startDate = getStartDate(days);

  const [trips, vehicles, expenses, fuelLogs, maintenanceLogs] =
    await Promise.all([
      prisma.trip.findMany({
        where: {
          scheduledStartTime: {
            gte: startDate,
          },
        },
        include: {
          vehicle: true,
          driver: true,
        },
      }),

      prisma.vehicle.findMany(),

      prisma.expense.findMany({
        where: {
          expenseDate: {
            gte: startDate,
          },
        },
      }),

      prisma.fuelLog.findMany({
        where: {
          fuelledAt: {
            gte: startDate,
          },
        },
        include: {
          vehicle: true,
        },
      }),

      prisma.maintenanceLog.findMany({
        where: {
          scheduledDate: {
            gte: startDate,
          },
        },
      }),
    ]);

  return {
    summary: calculateSummary(trips, vehicles, expenses),
    tripPerformance: calculateTripPerformance(trips, days),
    fleetUtilization: calculateFleetUtilization(vehicles),
    expenseTrend: calculateExpenseTrend(expenses, days),
    expenseBreakdown: calculateExpenseBreakdown(expenses),
    fuelEfficiency: calculateFuelEfficiency(fuelLogs, trips),
    vehiclePerformance: calculateVehiclePerformance(
      vehicles,
      trips,
      fuelLogs,
      maintenanceLogs,
    ),
  };
}

function calculateSummary(trips, vehicles, expenses) {
  const totalDistance = trips.reduce(
    (sum, trip) => sum + toNumber(trip.distanceKm),
    0,
  );

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + toNumber(expense.amount),
    0,
  );

  const utilizedVehicles = vehicles.filter(
    (vehicle) => vehicle.status === "ON_TRIP",
  ).length;

  const utilization = vehicles.length
    ? (utilizedVehicles / vehicles.length) * 100
    : 0;

  return {
    totalTrips: trips.length,
    totalDistance: Math.round(totalDistance),
    fleetUtilization: Number(utilization.toFixed(1)),
    totalExpenses: Math.round(totalExpenses),
    costPerKm: totalDistance
      ? Number((totalExpenses / totalDistance).toFixed(2))
      : 0,
  };
}

function calculateTripPerformance(trips, days) {
  const grouped = {};

  trips.forEach((trip) => {
    const date = new Date(trip.scheduledStartTime);

    let key;

    if (days <= 30) {
      key = date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
    } else if (days <= 90) {
      const weekStart = new Date(date);

      weekStart.setDate(date.getDate() - date.getDay());

      key = weekStart.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
    } else {
      key = date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      });
    }

    if (!grouped[key]) {
      grouped[key] = {
        key,
        date: date.getTime(),
        completed: 0,
        delayed: 0,
      };
    }

    if (trip.status === "COMPLETED") {
      grouped[key].completed++;
    }

    if (trip.status === "DELAYED") {
      grouped[key].delayed++;
    }
  });

  return Object.values(grouped)
    .sort((a, b) => a.date - b.date)
    .map(({ date, ...item }) => item);
}

function calculateFleetUtilization(vehicles) {
  const statusMap = {
    ON_TRIP: "On Trip",
    AVAILABLE: "Available",
    MAINTENANCE: "Maintenance",
    IDLE: "Idle",
    OFFLINE: "Offline",
  };

  const grouped = {};

  vehicles.forEach((vehicle) => {
    const name = statusMap[vehicle.status];

    grouped[name] = (grouped[name] || 0) + 1;
  });

  return Object.entries(grouped).map(([name, count]) => ({
    name,
    value: vehicles.length
      ? Number(((count / vehicles.length) * 100).toFixed(1))
      : 0,
    count,
  }));
}

function calculateExpenseTrend(expenses, days) {
  const grouped = {};

  expenses.forEach((expense) => {
    const date = new Date(expense.expenseDate);

    let key;

    if (days <= 30) {
      key = date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
    } else if (days <= 90) {
      const weekStart = new Date(date);

      weekStart.setDate(date.getDate() - date.getDay());

      key = weekStart.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
    } else {
      key = date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      });
    }

    if (!grouped[key]) {
      grouped[key] = {
        key,
        date: date.getTime(),
        amount: 0,
      };
    }

    grouped[key].amount += toNumber(expense.amount);
  });

  return Object.values(grouped)
    .sort((a, b) => a.date - b.date)
    .map((item) => ({
      month: item.key,
      expenses: Number((item.amount / 100000).toFixed(2)),
    }));
}
function calculateExpenseBreakdown(expenses) {
  const grouped = {};

  const total = expenses.reduce(
    (sum, expense) => sum + toNumber(expense.amount),
    0,
  );

  expenses.forEach((expense) => {
    grouped[expense.category] =
      (grouped[expense.category] || 0) + toNumber(expense.amount);
  });

  return Object.entries(grouped).map(([name, amount]) => ({
    name: name.replaceAll("_", " "),
    value: total ? Number(((amount / total) * 100).toFixed(1)) : 0,
    amount: Math.round(amount),
  }));
}

function calculateFuelEfficiency(fuelLogs, trips) {
  const vehicleMap = {};

  fuelLogs.forEach((log) => {
    if (!vehicleMap[log.vehicleId]) {
      vehicleMap[log.vehicleId] = {
        vehicleId: log.vehicleId,
        vehicle: log.vehicle.registrationNumber,
        fuelConsumed: 0,
        fuelCost: 0,
      };
    }

    vehicleMap[log.vehicleId].fuelConsumed += toNumber(log.quantityLitres);

    vehicleMap[log.vehicleId].fuelCost += toNumber(log.totalCost);
  });

  trips.forEach((trip) => {
    if (!vehicleMap[trip.vehicleId]) return;

    vehicleMap[trip.vehicleId].distance =
      (vehicleMap[trip.vehicleId].distance || 0) + toNumber(trip.distanceKm);
  });

  const vehicles = Object.values(vehicleMap).map((vehicle) => {
    const mileage = vehicle.fuelConsumed
      ? (vehicle.distance || 0) / vehicle.fuelConsumed
      : 0;

    return {
      ...vehicle,
      mileage: Number(mileage.toFixed(2)),
      fuelCost: Math.round(vehicle.fuelCost),
    };
  });

  const totalFuel = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.fuelConsumed,
    0,
  );

  const totalCost = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.fuelCost,
    0,
  );

  const totalDistance = vehicles.reduce(
    (sum, vehicle) => sum + (vehicle.distance || 0),
    0,
  );

  return {
    averageMileage: totalFuel
      ? Number((totalDistance / totalFuel).toFixed(2))
      : 0,

    totalFuelConsumed: Number(totalFuel.toFixed(2)),
    totalFuelCost: totalCost,

    vehicles: vehicles.sort((a, b) => b.mileage - a.mileage).slice(0, 10),
  };
}

function calculateVehiclePerformance(
  vehicles,
  trips,
  fuelLogs,
  maintenanceLogs,
) {
  return vehicles
    .map((vehicle) => {
      const vehicleTrips = trips.filter(
        (trip) => trip.vehicleId === vehicle.id,
      );

      const vehicleFuelLogs = fuelLogs.filter(
        (log) => log.vehicleId === vehicle.id,
      );

      const vehicleMaintenance = maintenanceLogs.filter(
        (log) => log.vehicleId === vehicle.id,
      );

      const completedTrips = vehicleTrips.filter(
        (trip) => trip.status === "COMPLETED",
      ).length;

      const delayedTrips = vehicleTrips.filter(
        (trip) => trip.status === "DELAYED",
      ).length;

      const completionRate = vehicleTrips.length
        ? completedTrips / vehicleTrips.length
        : 0;

      const delayRate = vehicleTrips.length
        ? delayedTrips / vehicleTrips.length
        : 0;

      const distance = vehicleTrips.reduce(
        (sum, trip) => sum + toNumber(trip.distanceKm),
        0,
      );

      const fuel = vehicleFuelLogs.reduce(
        (sum, log) => sum + toNumber(log.quantityLitres),
        0,
      );

      const mileage = fuel ? distance / fuel : 0;

      const maintenancePenalty = Math.min(vehicleMaintenance.length * 2, 20);

      const score =
        completionRate * 50 +
        Math.max(0, 20 - delayRate * 20) +
        Math.min(mileage * 5, 20) +
        Math.max(0, 10 - maintenancePenalty);

      return {
        vehicle: vehicle.registrationNumber,
        score: Math.min(100, Math.round(score)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}
