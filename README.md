# Meridian — Employee Management System

Full-stack EMS: Node/Express + SQLite (built-in `node:sqlite`, no native compile step) backend, React + Vite frontend.

## Folder structure

```
ems/
  backend/
    db/            schema.sql, db.js, seed.js
    middleware/     auth.js (JWT + role guard)
    routes/         auth, employees, attendance, payroll, projects, leaves, announcements, stats
    server.js
    package.json
    .env.example
  frontend/
    src/
      api/          axios client
      context/      AuthContext, ToastContext
      components/   Navbar, Footer, DashboardLayout, Modal, StatusChip, ProtectedRoute
      pages/         Landing, Login, Register, AdminDashboard, EmployeeDashboard, NotFound
      pages/admin/    Overview, StaffRecords, Payroll, Attendance, Projects, Leaves, Announcements
      pages/employee/ Overview, MyProfile, MyAttendance, MyPayroll, MyProjects, MyLeaves
      styles/        global.css, dashboard.css
    index.html
    vite.config.js
    package.json
```

## Requirements

- Node.js **>= 22.5.0** (uses the built-in `node:sqlite` module — no native build tools needed)

## Setup

```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npm run seed      # creates departments + admin account (admin@ems.local / Admin@123)
npm run dev        # starts API on http://localhost:5000

# 2. Frontend (in a second terminal)
cd frontend
npm install
npm run dev         # starts app on http://localhost:5173 (proxies /api to :5000)
```

Open http://localhost:5173.

- **Admin login:** admin@ems.local / Admin@123
- **Employee:** register a new account from the landing page ("Register now" → Employee)
- To register a **second admin**, use role toggle "Admin" and enter the setup code from `backend/.env` (`ADMIN_SETUP_CODE`, default `EMS-ADMIN-2026`)

## Relational schema (SQLite)

- `users` — auth identities (`role`: admin | employee)
- `employees` — 1:1 with users; staff records, salary, manager, department
- `departments`
- `attendance` — one row per employee per date
- `payroll` — one row per employee per month/year
- `projects`
- `project_assignments` — M:N employees ↔ projects
- `leave_requests`
- `announcements`

Full DDL: `backend/db/schema.sql`.

## Access control

- All `/api/*` routes except `/auth/*` and `/employees/departments` require a JWT (`Authorization: Bearer <token>`).
- Admin-only routes are guarded server-side (`adminOnly` middleware) — not just hidden in the UI.
- Employees can only read/edit their **own** employee record, attendance, payroll, projects, leave requests. Verified server-side by comparing `req.user.employeeId` to the resource's `employee_id`.
- Employee self-edits are restricted to `phone` and `address`; salary, department, designation, status changes are admin-only fields, enforced in `routes/employees.js`.

## Notes

- Passwords hashed with bcrypt.
- JWT expiry configurable via `.env` (`JWT_EXPIRES_IN`, default 7 days).
- No dummy buttons: every action (clock in/out, create/edit employee, generate payslip, mark paid, assign project, apply/approve leave, post announcement, subscribe footer form) calls a real API endpoint and reflects the server response.
