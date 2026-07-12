# TransitOps — Smart Transport Operations Platform

Full-stack implementation for the hackathon brief: React (Vite) frontend +
Node/Express backend backed by a local MySQL database, covering every
mandatory feature and business rule in the spec.

## What's implemented

**Backend (Express + MySQL, `/backend`)**
- JWT authentication with bcrypt password hashing, RBAC for 4 roles
  (`fleet_manager`, `driver`, `safety_officer`, `financial_analyst`)
- Vehicle registry (CRUD, unique reg. no, status lifecycle)
- Driver management (CRUD, license expiry tracking, status lifecycle)
- Trip management with full lifecycle: Draft → Dispatched → Completed / Cancelled
- All mandatory business rules enforced server-side:
  - Unique registration numbers
  - Retired/In Shop vehicles excluded from dispatch
  - Expired-license or Suspended drivers cannot be assigned
  - Vehicle/driver already On Trip cannot be double-booked
  - Cargo weight validated against max load capacity
  - Dispatch/Complete/Cancel automatically transition vehicle & driver status
  - Completing a trip updates the vehicle's odometer and auto-creates a fuel log
  - Creating a maintenance record flips the vehicle to "In Shop"; closing it
    restores "Available" (unless Retired)
- Fuel logs + other expenses (tolls/misc), with per-vehicle cost summaries
- Dashboard KPIs (active/available vehicles, in maintenance, active/pending
  trips, drivers on duty, fleet utilization %) with type/region filters
- Analytics: fuel efficiency, operational cost, ROI per vehicle, fleet
  utilization, plus CSV export
- Driver license expiry alerts endpoint

**Frontend (React + Tailwind, `/frontend`)**
- Real login/signup wired to the API (JWT stored client-side), protected routes
- Sidebar with role-aware navigation and logout
- Fleet Management — full CRUD, filters, sorting, pagination, retire action
- Drivers — full CRUD, license expiry badges, suspend/reinstate
- Trips — create (Draft), dispatch, complete (capture odometer/fuel/revenue),
  cancel, with the same validations as the backend surfaced in the UI
- Maintenance — create records, close records
- Expenses — fuel logs + toll/misc expenses, running totals
- Analytics — charts (fuel efficiency, operational cost, ROI) + CSV export
- Dashboard — live KPIs, vehicle status breakdown chart, recent trips, active
  maintenance, type/region filters

## Getting started locally

### 1. Database

You need a local MySQL server running. Then:

```bash
mysql -u root -p < backend/sql/schema.sql
```

This creates the `transitops` database and all tables.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # edit DB_PASSWORD / JWT_SECRET as needed
npm run seed               # optional: creates one demo user per role + sample vehicles/drivers
npm run dev                 # starts on http://localhost:8000
```

Seeded demo accounts (password `Password123!` for all):
- fleetmanager@transitops.com
- driver@transitops.com
- safety@transitops.com
- finance@transitops.com

### 3. Frontend

```bash
cd frontend
npm install
# .env already points VITE_API_URL at http://localhost:8000 — edit if needed
npm run dev                 # starts on http://localhost:5173
```

Open http://localhost:5173, sign in (or tap a role on the login screen to
autofill a seeded demo account), and you're in.

## Notes / what's still a stretch goal

The mandatory deliverables and business rules above are fully implemented and
tested end-to-end (server + full trip/maintenance lifecycle) in this build.
Bonus items not implemented: PDF export, email reminders for expiring
licenses, vehicle document uploads, and dark mode. The `/drivers/alerts/expiring`
endpoint is in place server-side as a foundation for the email-reminder bonus
feature if you want to build on it.
