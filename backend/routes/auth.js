const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/db");

const router = express.Router();

function signToken(user, employeeId) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, employeeId: employeeId || null },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function nextEmployeeCode() {
  const row = db.prepare("SELECT COUNT(*) as c FROM employees").get();
  const n = row.c + 1;
  return `EMP-${String(n).padStart(4, "0")}`;
}

// ---------------------------------------------------------------
// POST /api/auth/register  (self-service employee registration)
// ---------------------------------------------------------------
router.post("/register", (req, res) => {
  const { email, password, firstName, lastName, department, designation, adminCode } = req.body;

  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase().trim());
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const role = adminCode && adminCode === process.env.ADMIN_SETUP_CODE ? "admin" : "employee";
  const hash = bcrypt.hashSync(password, 10);

  const tx = db.transaction(() => {
    const userInfo = db
      .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)")
      .run(email.toLowerCase().trim(), hash, role);
    const userId = userInfo.lastInsertRowid;

    let employeeId = null;
    if (role === "employee") {
      let deptId = null;
      if (department) {
        const dept = db.prepare("SELECT id FROM departments WHERE name = ?").get(department);
        deptId = dept ? dept.id : null;
      }
      const empInfo = db
        .prepare(
          `INSERT INTO employees (user_id, employee_code, first_name, last_name, department_id, designation)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(userId, nextEmployeeCode(), firstName.trim(), lastName.trim(), deptId, designation || "Staff");
      employeeId = empInfo.lastInsertRowid;
    }
    return { userId, employeeId, role };
  });

  try {
    const { userId, employeeId, role: finalRole } = tx();
    const token = signToken({ id: userId, email, role: finalRole }, employeeId);
    return res.status(201).json({
      token,
      user: { id: userId, email, role: finalRole, employeeId },
    });
  } catch (err) {
    return res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

// ---------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase().trim());
  if (!user || !user.is_active) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const employee = db.prepare("SELECT id FROM employees WHERE user_id = ?").get(user.id);
  const token = signToken(user, employee ? employee.id : null);

  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: employee ? employee.id : null,
    },
  });
});

// ---------------------------------------------------------------
// GET /api/auth/me
// ---------------------------------------------------------------
router.get("/me", (req, res) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Not authenticated." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return res.json({ user: payload });
  } catch {
    return res.status(401).json({ error: "Session expired." });
  }
});

module.exports = router;
