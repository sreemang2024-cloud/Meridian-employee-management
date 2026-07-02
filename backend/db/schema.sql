-- ============================================================
-- EMS Relational Schema (SQLite)
-- ============================================================

PRAGMA foreign_keys = ON;

-- Departments -------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

-- Users (auth) --------------------------------------------------
-- One row per login identity. role determines access scope.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','employee')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Employees (1:1 with users when role='employee') --------------
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_code TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  dob TEXT,
  gender TEXT,
  phone TEXT,
  address TEXT,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  designation TEXT,
  date_of_joining TEXT NOT NULL DEFAULT (date('now')),
  employment_status TEXT NOT NULL DEFAULT 'active' CHECK (employment_status IN ('active','on-leave','terminated')),
  manager_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
  base_salary REAL NOT NULL DEFAULT 0,
  photo_color TEXT DEFAULT '#1c2331',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Attendance ------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  check_in TEXT,
  check_out TEXT,
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present','absent','leave','half-day')),
  UNIQUE(employee_id, date)
);

-- Payroll -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS payroll (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL,
  basic_salary REAL NOT NULL DEFAULT 0,
  allowances REAL NOT NULL DEFAULT 0,
  deductions REAL NOT NULL DEFAULT 0,
  net_salary REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid')),
  paid_on TEXT,
  UNIQUE(employee_id, month, year)
);

-- Projects ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  client TEXT,
  description TEXT,
  start_date TEXT,
  end_date TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','on-hold','completed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Project assignments (M:N employees <-> projects) ------------------
CREATE TABLE IF NOT EXISTS project_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role_in_project TEXT NOT NULL DEFAULT 'Contributor',
  assigned_date TEXT NOT NULL DEFAULT (date('now')),
  UNIQUE(project_id, employee_id)
);

-- Leave requests ------------------------------------------------------
CREATE TABLE IF NOT EXISTS leave_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  from_date TEXT NOT NULL,
  to_date TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  applied_on TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- Announcements (admin -> all employees) ------------------------------
CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  posted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  posted_on TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_attendance_emp ON attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_payroll_emp ON payroll(employee_id);
CREATE INDEX IF NOT EXISTS idx_assignments_emp ON project_assignments(employee_id);
CREATE INDEX IF NOT EXISTS idx_assignments_proj ON project_assignments(project_id);
