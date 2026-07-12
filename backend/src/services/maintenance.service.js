import prisma from "../lib/prisma.js";

export async function getMaintenanceRecords({ search = "", status, type }) {
  const records = await prisma.maintenanceLog.findMany({
    where: {
      AND: [
        search
          ? {
              OR: [
                {
                  vehicle: {
                    registrationNumber: {
                      contains: search,
                      mode: "insensitive",
                    },
                  },
                },
                {
                  serviceProvider: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
                {
                  description: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {},

        status ? { status } : {},
        type ? { maintenanceType: type } : {},
      ],
    },

    include: {
      vehicle: {
        select: {
          id: true,
          registrationNumber: true,
          manufacturer: true,
          model: true,
        },
      },
    },

    orderBy: {
      scheduledDate: "desc",
    },
  });

  return records;
}

export async function getMaintenanceSummary() {
  const records = await prisma.maintenanceLog.findMany();

  const totalCost = records.reduce(
    (sum, record) => sum + Number(record.cost),
    0,
  );

  const completed = records.filter(
    (record) => record.status === "COMPLETED",
  ).length;

  const pending = records.filter((record) =>
    ["SCHEDULED", "IN_PROGRESS"].includes(record.status),
  ).length;

  const overdue = records.filter(
    (record) =>
      record.status === "OVERDUE" ||
      (record.status === "SCHEDULED" &&
        new Date(record.scheduledDate) < new Date()),
  ).length;

  return {
    totalRecords: records.length,
    totalCost,
    completed,
    pending,
    overdue,
  };
}

export async function createMaintenance(data) {
  return prisma.maintenanceLog.create({
    data: {
      vehicleId: data.vehicleId,
      maintenanceType: data.maintenanceType,
      description: data.description,
      scheduledDate: new Date(data.scheduledDate),
      cost: Number(data.cost || 0),
      serviceProvider: data.serviceProvider || null,
      status: "SCHEDULED",
    },

    include: {
      vehicle: true,
    },
  });
}

export async function completeMaintenance(id) {
  return prisma.$transaction(async (tx) => {
    const maintenance = await tx.maintenanceLog.update({
      where: { id },

      data: {
        status: "COMPLETED",
        completedDate: new Date(),
      },
    });

    await tx.vehicle.update({
      where: {
        id: maintenance.vehicleId,
      },

      data: {
        status: "AVAILABLE",
      },
    });

    return maintenance;
  });
}

export async function deleteMaintenance(id) {
  return prisma.maintenanceLog.delete({
    where: { id },
  });
}
