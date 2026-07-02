const express = require("express");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

// GET /api/stats/admin
router.get("/admin", adminOnly, (req, res) => {
  const totalEmployees = db.prepare("SELECT COUNT(*) c FROM employees WHERE employment_status != 'terminated'").get().c;
  const today = new Date().toISOString().slice(0, 10);
  const presentToday = db.prepare("SELECT COUNT(*) c FROM attendance WHERE date = ? AND status = 'present'").get(today).c;
  const activeProjects = db.prepare("SELECT COUNT(*) c FROM projects WHERE status = 'active'").get().c;
  const pendingLeaves = db.prepare("SELECT COUNT(*) c FROM leave_requests WHERE status = 'pending'").get().c;
  const pendingPayroll = db.prepare("SELECT COUNT(*) c FROM payroll WHERE status = 'pending'").get().c;
  const byDept = db
    .prepare(
      `SELECT d.name, COUNT(e.id) c FROM departments d LEFT JOIN employees e ON e.department_id = d.id AND e.employment_status != 'terminated' GROUP BY d.id ORDER BY c DESC`
    )
    .all();
  res.json({ totalEmployees, presentToday, activeProjects, pendingLeaves, pendingPayroll, byDept });
});

module.exports = router;
