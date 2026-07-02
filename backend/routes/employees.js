const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/employees/departments — public, needed by the registration form
router.get("/departments", (req, res) => {
  res.json({ departments: db.prepare("SELECT * FROM departments ORDER BY name").all() });
});

router.use(authRequired);

const EMPLOYEE_SELECT = `
  SELECT e.id, e.employee_code, e.first_name, e.last_name, e.dob, e.gender, e.phone, e.address,
         e.designation, e.date_of_joining, e.employment_status, e.base_salary, e.photo_color,
         e.manager_id, d.id as department_id, d.name as department_name,
         u.email, u.id as user_id,
         m.first_name as manager_first_name, m.last_name as manager_last_name
  FROM employees e
  LEFT JOIN departments d ON d.id = e.department_id
  LEFT JOIN users u ON u.id = e.user_id
  LEFT JOIN employees m ON m.id = e.manager_id
`;

// GET /api/employees  (admin: all staff, employee: forbidden - use /me)
router.get("/", adminOnly, (req, res) => {
  const rows = db.prepare(`${EMPLOYEE_SELECT} ORDER BY e.id DESC`).all();
  res.json({ employees: rows });
});

// GET /api/employees/me
router.get("/me", (req, res) => {
  if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked to this account." });
  const row = db.prepare(`${EMPLOYEE_SELECT} WHERE e.id = ?`).get(req.user.employeeId);
  if (!row) return res.status(404).json({ error: "Employee record not found." });
  res.json({ employee: row });
});

// GET /api/employees/:id (admin only, or the employee themselves)
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (req.user.role !== "admin" && req.user.employeeId !== id) {
    return res.status(403).json({ error: "You can only view your own record." });
  }
  const row = db.prepare(`${EMPLOYEE_SELECT} WHERE e.id = ?`).get(id);
  if (!row) return res.status(404).json({ error: "Employee not found." });
  res.json({ employee: row });
});

// POST /api/employees (admin creates a staff record + login)
router.post("/", adminOnly, (req, res) => {
  const { email, password, firstName, lastName, department, designation, phone, address, dob, gender, baseSalary, managerId } = req.body;
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: "Email, password, first and last name are required." });
  }
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase().trim());
  if (existing) return res.status(409).json({ error: "Email already in use." });

  let deptId = null;
  if (department) {
    const dept = db.prepare("SELECT id FROM departments WHERE name = ?").get(department);
    deptId = dept ? dept.id : null;
  }

  const hash = bcrypt.hashSync(password, 10);
  const countRow = db.prepare("SELECT COUNT(*) as c FROM employees").get();
  const code = `EMP-${String(countRow.c + 1).padStart(4, "0")}`;

  const tx = db.transaction(() => {
    const u = db.prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'employee')").run(email.toLowerCase().trim(), hash);
    const e = db
      .prepare(
        `INSERT INTO employees (user_id, employee_code, first_name, last_name, dob, gender, phone, address, department_id, designation, base_salary, manager_id)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(u.lastInsertRowid, code, firstName, lastName, dob || null, gender || null, phone || null, address || null, deptId, designation || "Staff", baseSalary || 0, managerId || null);
    return e.lastInsertRowid;
  });

  try {
    const id = tx();
    const row = db.prepare(`${EMPLOYEE_SELECT} WHERE e.id = ?`).get(id);
    res.status(201).json({ employee: row });
  } catch (err) {
    res.status(500).json({ error: "Could not create employee record." });
  }
});

// PATCH /api/employees/:id
// Admin can edit everything. Employees can only edit their own contact-info fields.
const ADMIN_EDITABLE = ["first_name", "last_name", "dob", "gender", "phone", "address", "department_id", "designation", "employment_status", "base_salary", "manager_id"];
const SELF_EDITABLE = ["phone", "address"];

router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const isAdmin = req.user.role === "admin";
  const isSelf = req.user.employeeId === id;
  if (!isAdmin && !isSelf) return res.status(403).json({ error: "You can only edit your own record." });

  const allowedFields = isAdmin ? ADMIN_EDITABLE : SELF_EDITABLE;
  const body = req.body || {};
  const fieldMap = {
    firstName: "first_name",
    lastName: "last_name",
    dob: "dob",
    gender: "gender",
    phone: "phone",
    address: "address",
    departmentId: "department_id",
    designation: "designation",
    employmentStatus: "employment_status",
    baseSalary: "base_salary",
    managerId: "manager_id",
  };

  const sets = [];
  const values = [];
  Object.entries(fieldMap).forEach(([camel, col]) => {
    if (allowedFields.includes(col) && Object.prototype.hasOwnProperty.call(body, camel)) {
      sets.push(`${col} = ?`);
      values.push(body[camel]);
    }
  });

  if (sets.length === 0) return res.status(400).json({ error: "No editable fields provided." });

  values.push(id);
  db.prepare(`UPDATE employees SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  const row = db.prepare(`${EMPLOYEE_SELECT} WHERE e.id = ?`).get(id);
  res.json({ employee: row });
});

// DELETE /api/employees/:id (admin only - deactivates, does not hard-delete history)
router.delete("/:id", adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(id);
  if (!emp) return res.status(404).json({ error: "Employee not found." });
  db.prepare("UPDATE employees SET employment_status = 'terminated' WHERE id = ?").run(id);
  db.prepare("UPDATE users SET is_active = 0 WHERE id = ?").run(emp.user_id);
  res.json({ ok: true });
});

module.exports = router;
