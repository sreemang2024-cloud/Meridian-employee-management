const express = require("express");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

const LEAVE_SELECT = `
  SELECT l.*, e.first_name, e.last_name, e.employee_code
  FROM leave_requests l JOIN employees e ON e.id = l.employee_id
`;

// GET /api/leaves (admin: all, employee: own)
router.get("/", (req, res) => {
  if (req.user.role === "admin") {
    return res.json({ leaves: db.prepare(`${LEAVE_SELECT} ORDER BY l.applied_on DESC`).all() });
  }
  if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked." });
  res.json({ leaves: db.prepare(`${LEAVE_SELECT} WHERE l.employee_id = ? ORDER BY l.applied_on DESC`).all(req.user.employeeId) });
});

// POST /api/leaves (employee applies)
router.post("/", (req, res) => {
  if (!req.user.employeeId) return res.status(403).json({ error: "Only employees can apply for leave." });
  const { fromDate, toDate, reason } = req.body;
  if (!fromDate || !toDate) return res.status(400).json({ error: "fromDate and toDate are required." });
  const info = db
    .prepare("INSERT INTO leave_requests (employee_id, from_date, to_date, reason) VALUES (?,?,?,?)")
    .run(req.user.employeeId, fromDate, toDate, reason || null);
  const row = db.prepare(`${LEAVE_SELECT} WHERE l.id = ?`).get(info.lastInsertRowid);
  res.status(201).json({ leave: row });
});

// PATCH /api/leaves/:id (admin approves/rejects)
router.patch("/:id", adminOnly, (req, res) => {
  const { status } = req.body;
  if (!["approved", "rejected"].includes(status)) return res.status(400).json({ error: "status must be approved or rejected." });
  db.prepare("UPDATE leave_requests SET status = ?, reviewed_by = ? WHERE id = ?").run(status, req.user.id, req.params.id);
  const row = db.prepare(`${LEAVE_SELECT} WHERE l.id = ?`).get(req.params.id);
  if (!row) return res.status(404).json({ error: "Leave request not found." });
  if (status === "approved") {
    db.prepare("INSERT OR IGNORE INTO attendance (employee_id, date, status) VALUES (?, ?, 'leave')").run(row.employee_id, row.from_date);
  }
  res.json({ leave: row });
});

module.exports = router;
