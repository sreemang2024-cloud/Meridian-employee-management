const express = require("express");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

const PAYROLL_SELECT = `
  SELECT p.*, e.first_name, e.last_name, e.employee_code
  FROM payroll p
  JOIN employees e ON e.id = p.employee_id
`;

// GET /api/payroll (admin: all, optional ?month=&year=)
router.get("/", adminOnly, (req, res) => {
  const { month, year } = req.query;
  let rows;
  if (month && year) {
    rows = db.prepare(`${PAYROLL_SELECT} WHERE p.month = ? AND p.year = ? ORDER BY e.first_name`).all(month, year);
  } else {
    rows = db.prepare(`${PAYROLL_SELECT} ORDER BY p.year DESC, p.month DESC`).all();
  }
  res.json({ payroll: rows });
});

// GET /api/payroll/me
router.get("/me", (req, res) => {
  if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked." });
  const rows = db.prepare(`${PAYROLL_SELECT} WHERE p.employee_id = ? ORDER BY p.year DESC, p.month DESC`).all(req.user.employeeId);
  res.json({ payroll: rows });
});

// POST /api/payroll (admin generates/updates a payslip for an employee)
router.post("/", adminOnly, (req, res) => {
  const { employeeId, month, year, basicSalary, allowances = 0, deductions = 0 } = req.body;
  if (!employeeId || !month || !year || basicSalary == null) {
    return res.status(400).json({ error: "employeeId, month, year and basicSalary are required." });
  }
  const net = Number(basicSalary) + Number(allowances) - Number(deductions);
  const existing = db.prepare("SELECT id FROM payroll WHERE employee_id = ? AND month = ? AND year = ?").get(employeeId, month, year);

  if (existing) {
    db.prepare(
      "UPDATE payroll SET basic_salary=?, allowances=?, deductions=?, net_salary=? WHERE id=?"
    ).run(basicSalary, allowances, deductions, net, existing.id);
  } else {
    db.prepare(
      "INSERT INTO payroll (employee_id, month, year, basic_salary, allowances, deductions, net_salary) VALUES (?,?,?,?,?,?,?)"
    ).run(employeeId, month, year, basicSalary, allowances, deductions, net);
  }
  const row = db.prepare(`${PAYROLL_SELECT} WHERE p.employee_id = ? AND p.month = ? AND p.year = ?`).get(employeeId, month, year);
  res.status(201).json({ payroll: row });
});

// PATCH /api/payroll/:id/pay  (admin marks a payslip as paid)
router.patch("/:id/pay", adminOnly, (req, res) => {
  const id = Number(req.params.id);
  db.prepare("UPDATE payroll SET status = 'paid', paid_on = datetime('now') WHERE id = ?").run(id);
  const row = db.prepare(`${PAYROLL_SELECT} WHERE p.id = ?`).get(id);
  if (!row) return res.status(404).json({ error: "Payslip not found." });
  res.json({ payroll: row });
});

module.exports = router;
