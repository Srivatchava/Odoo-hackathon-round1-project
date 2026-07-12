import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const cities = [
  "Hyderabad",
  "Mumbai",
  "Pune",
  "Bangalore",
  "Chennai",
  "Ahmedabad",
  "Vadodara",
  "Delhi",
];

const cargoTypes = [
  "Steel Coils",
  "Machinery",
  "Electronics",
  "Cement",
  "Automobile Parts",
  "Textiles",
];

const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const randomItem = (array) => array[Math.floor(Math.random() * array.length)];

async function main() {
  console.log("Seeding database...");

  await prisma.expense.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@transiops.com",
      passwordHash: "temporary-hash",
      role: "ADMIN",
      phone: "9876543210",
    },
  });

  const vehicles = [];

  for (let i = 1; i <= 50; i++) {
    const vehicle = await prisma.vehicle.create({
      data: {
        registrationNumber: `TS09 AB ${String(i).padStart(4, "0")}`,
        vehicleType: randomItem([
          "TRUCK",
          "LORRY",
          "TRAILER",
          "TANKER",
          "CONTAINER_TRUCK",
        ]),
        manufacturer: randomItem([
          "Tata",
          "Ashok Leyland",
          "BharatBenz",
          "Eicher",
        ]),
        model: `Model ${random(100, 900)}`,
        year: random(2018, 2026),
        capacityTons: random(10, 40),
        status: randomItem([
          "AVAILABLE",
          "ON_TRIP",
          "MAINTENANCE",
          "IDLE",
          "OFFLINE",
        ]),
        currentLatitude: 17 + Math.random(),
        currentLongitude: 78 + Math.random(),
        odometerKm: random(20000, 250000),
        fuelType: "DIESEL",
      },
    });

    vehicles.push(vehicle);
  }

  const drivers = [];

  for (let i = 1; i <= 65; i++) {
    const driver = await prisma.driver.create({
      data: {
        name: `Driver ${i}`,
        phone: `90000${String(i).padStart(5, "0")}`,
        email: `driver${i}@transiops.com`,
        licenseNumber: `DL-TS-${String(i).padStart(6, "0")}`,
        licenseType: "HMV",
        licenseExpiry: new Date(
          2027 + random(0, 4),
          random(0, 11),
          random(1, 28),
        ),
        status: randomItem(["AVAILABLE", "ON_TRIP", "ON_LEAVE", "INACTIVE"]),
        experienceYears: random(1, 20),
        rating: (random(30, 50) / 10).toFixed(1),

        // adjust type if your schema uses Decimal
        safetyScore: random(60, 100),
      },
    });

    drivers.push(driver);
  }

  const trips = [];

  for (let i = 0; i < 800; i++) {
    let origin = randomItem(cities);
    let destination = randomItem(cities);

    while (origin === destination) {
      destination = randomItem(cities);
    }

    const daysAgo = random(0, 365);

    const scheduledStartTime = new Date();
    scheduledStartTime.setDate(scheduledStartTime.getDate() - daysAgo);

    const distanceKm = random(120, 1500);

    const estimatedArrivalTime = new Date(
      scheduledStartTime.getTime() + random(5, 30) * 60 * 60 * 1000,
    );

    const status =
      daysAgo <= 2
        ? randomItem(["IN_TRANSIT", "DELAYED", "SCHEDULED"])
        : randomItem([
            "COMPLETED",
            "COMPLETED",
            "COMPLETED",
            "DELAYED",
            "CANCELLED",
          ]);

    const trip = await prisma.trip.create({
      data: {
        vehicleId: randomItem(vehicles).id,
        driverId: randomItem(drivers).id,
        origin,
        destination,
        cargoType: randomItem(cargoTypes),
        cargoWeightTons: random(5, 35),
        distanceKm,
        scheduledStartTime,
        actualStartTime: status !== "SCHEDULED" ? scheduledStartTime : null,
        estimatedArrivalTime,
        actualArrivalTime:
          status === "COMPLETED"
            ? new Date(
                estimatedArrivalTime.getTime() + random(-120, 180) * 60 * 1000,
              )
            : null,
        status,
      },
    });

    trips.push(trip);
  }

  for (let i = 0; i < 900; i++) {
    const vehicle = randomItem(vehicles);
    const trip = randomItem(trips);

    const quantity = random(80, 400);
    const price = random(88, 98);

    await prisma.fuelLog.create({
      data: {
        vehicleId: vehicle.id,
        tripId: Math.random() > 0.2 ? trip.id : null,
        quantityLitres: quantity,
        pricePerLitre: price,
        totalCost: quantity * price,
        odometerKm: random(20000, 250000),
        fuelStation: randomItem([
          "Indian Oil",
          "HP Fuel Station",
          "Bharat Petroleum",
        ]),
        fuelledAt: trip.scheduledStartTime,
      },
    });
  }

  for (let i = 0; i < 250; i++) {
    const vehicle = randomItem(vehicles);

    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() - random(-30, 150));

    const status = randomItem([
      "COMPLETED",
      "COMPLETED",
      "SCHEDULED",
      "IN_PROGRESS",
      "OVERDUE",
    ]);

    await prisma.maintenanceLog.create({
      data: {
        vehicleId: vehicle.id,
        maintenanceType: randomItem([
          "OIL_CHANGE",
          "BRAKE_INSPECTION",
          "TYRE_ROTATION",
          "ENGINE_SERVICE",
          "GENERAL_SERVICE",
        ]),
        description: "Scheduled vehicle maintenance",
        scheduledDate,
        completedDate: status === "COMPLETED" ? scheduledDate : null,
        odometerAtService: random(20000, 250000),
        cost: random(3000, 50000),
        serviceProvider: randomItem([
          "Tata Service Centre",
          "FleetCare Workshop",
          "Highway Auto Services",
        ]),
        status,
      },
    });
  }

  for (let i = 0; i < 1000; i++) {
    const trip = randomItem(trips);
    const vehicle = randomItem(vehicles);

    await prisma.expense.create({
      data: {
        tripId: Math.random() > 0.2 ? trip.id : null,
        vehicleId: vehicle.id,
        createdById: user.id,
        category: randomItem([
          "FUEL",
          "TOLL",
          "MAINTENANCE",
          "DRIVER_ALLOWANCE",
          "PARKING",
          "FINE",
          "INSURANCE",
          "OTHER",
        ]),
        amount: random(200, 25000),
        description: "Operational expense",
        expenseDate: trip.scheduledStartTime,
      },
    });
  }

  console.log("Seed completed");
  console.log(`${vehicles.length} vehicles`);
  console.log(`${drivers.length} drivers`);
  console.log(`${trips.length} trips`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
