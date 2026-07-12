export const CATEGORIES = ["LMV", "HMV", "Heavy Truck", "Trailer", "Motorcycle"];

// Table-level status vocabulary (used for the driver list / add-driver form)
export const STATUSES = ["Available", "On Trip", "Off Duty", "Suspended"];

// Driver Status dropdown inside the View / Edit form, per spec
export const DRIVER_STATUS_OPTIONS = ["Active", "Off Duty", "Suspended"];

const FIRST_NAMES = [
    "Ravi", "Anita", "Suresh", "Priya", "Vikram", "Meena", "Arjun", "Kavita",
    "Rahul", "Sneha", "Manoj", "Deepa", "Sanjay", "Pooja", "Ajay", "Neha",
    "Kiran", "Divya", "Rohit", "Swati", "Amit", "Rekha", "Vinod", "Shalini",
    "Ganesh", "Lakshmi", "Naveen", "Asha", "Prakash", "Jyoti", "Harish", "Uma",
    "Dinesh", "Radha", "Mahesh",
];

const LAST_NAMES = [
    "Kumar", "Sharma", "Patel", "Reddy", "Singh", "Nair", "Iyer", "Gupta",
    "Das", "Rao", "Menon", "Verma", "Joshi", "Chatterjee", "Pillai",
];

function seededRandom(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
}

export function generateDrivers(count) {
    const drivers = [];
    for (let i = 0; i < count; i++) {
        const seed = i + 1;
        const first = FIRST_NAMES[i % FIRST_NAMES.length];
        const last = LAST_NAMES[(i * 3) % LAST_NAMES.length];
        const safetyScore = Math.floor(seededRandom(seed * 1.7) * 41) + 60; // 60-100
        const status = STATUSES[i % STATUSES.length];
        const year = 2026 + (i % 3);
        const month = String(((i * 5) % 12) + 1).padStart(2, "0");
        const day = String(((i * 7) % 28) + 1).padStart(2, "0");

        drivers.push({
            id: seed,
            name: `${first} ${last}`,
            licenseNumber: `DL-${String(1000 + i * 37).padStart(6, "0")}`,
            licenseCategory: CATEGORIES[i % CATEGORIES.length],
            licenseExpiry: `${year}-${month}-${day}`,
            contactNumber: `+91 9${String(100000000 + i * 9123).slice(0, 9)}`,
            safetyScore,
            status,
        });
    }
    return drivers;
}

export const INITIAL_DRIVERS = generateDrivers(34);