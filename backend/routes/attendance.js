const express = require("express");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
function timeStr() {
  return new Date().toISOString().slice(11, 19);
}

// GET /api/attendance/me?month=&year=
router.get("/me", (req, res) => {
  if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked." });
  const { month, year } = req.query;
  let rows;
  if (month && year) {
    rows = db
      .prepare(
        `SELECT * FROM attendance WHERE employee_id = ? AND strftime('%m', date) = ? AND strftime('%Y', date) = ? ORDER BY date DESC`
      )
      .all(req.user.employeeId, String(month).padStart(2, "0"), String(year));
  } else {
    rows = db.prepare("SELECT * FROM attendance WHERE employee_id = ? ORDER BY date DESC LIMIT 60").all(req.user.employeeId);
  }
  const todayRow = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?").get(req.user.employeeId, todayStr());
  res.json({ attendance: rows, today: todayRow || null });
});

// POST /api/attendance/clock-in
router.post("/clock-in", (req, res) => {
  if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked." });
  const date = todayStr();
  const existing = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?").get(req.user.employeeId, date);
  if (existing && existing.check_in) {
    return res.status(409).json({ error: "You have already clocked in today." });
  }
  if (existing) {
    db.prepare("UPDATE attendance SET check_in = ?, status = 'present' WHERE id = ?").run(timeStr(), existing.id);
  } else {
    db.prepare("INSERT INTO attendance (employee_id, date, check_in, status) VALUES (?, ?, ?, 'present')").run(req.user.employeeId, date, timeStr());
  }
  const row = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?").get(req.user.employeeId, date);
  res.json({ attendance: row });
});

// POST /api/attendance/clock-out
router.post("/clock-out", (req, res) => {
  if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked." });
  const date = todayStr();
  const existing = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?").get(req.user.employeeId, date);
  if (!existing || !existing.check_in) {
    return res.status(400).json({ error: "You need to clock in before clocking out." });
  }
  if (existing.check_out) {
    return res.status(409).json({ error: "You have already clocked out today." });
  }
  db.prepare("UPDATE attendance SET check_out = ? WHERE id = ?").run(timeStr(), existing.id);
  const row = db.prepare("SELECT * FROM attendance WHERE id = ?").get(existing.id);
  res.json({ attendance: row });
});

// GET /api/attendance  (admin: everyone, optional ?date=)
router.get("/", adminOnly, (req, res) => {
  const { date } = req.query;
  const d = date || todayStr();
  const rows = db
    .prepare(
      `SELECT e.id as employee_id, e.first_name, e.last_name, e.employee_code,
              a.check_in, a.check_out, a.status
       FROM employees e
       LEFT JOIN attendance a ON a.employee_id = e.id AND a.date = ?
       WHERE e.employment_status != 'terminated'
       ORDER BY e.first_name`
    )
    .all(d);
  res.json({ date: d, attendance: rows });
});

// POST /api/attendance/mark (admin sets status for an employee/date, e.g. leave/absent)
router.post("/mark", adminOnly, (req, res) => {
  const { employeeId, date, status } = req.body;
  if (!employeeId || !date || !status) return res.status(400).json({ error: "employeeId, date and status are required." });
  const existing = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?").get(employeeId, date);
  if (existing) {
    db.prepare("UPDATE attendance SET status = ? WHERE id = ?").run(status, existing.id);
  } else {
    db.prepare("INSERT INTO attendance (employee_id, date, status) VALUES (?, ?, ?)").run(employeeId, date, status);
  }
  const row = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?").get(employeeId, date);
  res.json({ attendance: row });
});

module.exports = router;
