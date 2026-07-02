const express = require("express");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

// GET /api/projects (admin: all with assignees, employee: only assigned projects)
router.get("/", (req, res) => {
  let projects;
  if (req.user.role === "admin") {
    projects = db.prepare("SELECT * FROM projects ORDER BY id DESC").all();
  } else {
    if (!req.user.employeeId) return res.status(404).json({ error: "No employee profile linked." });
    projects = db
      .prepare(
        `SELECT p.* FROM projects p
         JOIN project_assignments pa ON pa.project_id = p.id
         WHERE pa.employee_id = ? ORDER BY p.id DESC`
      )
      .all(req.user.employeeId);
  }

  const assignStmt = db.prepare(
    `SELECT pa.id, pa.role_in_project, e.id as employee_id, e.first_name, e.last_name, e.employee_code
     FROM project_assignments pa JOIN employees e ON e.id = pa.employee_id
     WHERE pa.project_id = ?`
  );
  const withTeam = projects.map((p) => ({ ...p, team: assignStmt.all(p.id) }));
  res.json({ projects: withTeam });
});

// POST /api/projects (admin creates)
router.post("/", adminOnly, (req, res) => {
  const { name, client, description, startDate, endDate } = req.body;
  if (!name) return res.status(400).json({ error: "Project name is required." });
  const info = db
    .prepare("INSERT INTO projects (name, client, description, start_date, end_date) VALUES (?,?,?,?,?)")
    .run(name, client || null, description || null, startDate || null, endDate || null);
  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ project: { ...row, team: [] } });
});

// PATCH /api/projects/:id (admin updates status/details)
router.patch("/:id", adminOnly, (req, res) => {
  const id = Number(req.params.id);
  const { name, client, description, startDate, endDate, status } = req.body;
  const sets = [];
  const values = [];
  if (name !== undefined) { sets.push("name = ?"); values.push(name); }
  if (client !== undefined) { sets.push("client = ?"); values.push(client); }
  if (description !== undefined) { sets.push("description = ?"); values.push(description); }
  if (startDate !== undefined) { sets.push("start_date = ?"); values.push(startDate); }
  if (endDate !== undefined) { sets.push("end_date = ?"); values.push(endDate); }
  if (status !== undefined) { sets.push("status = ?"); values.push(status); }
  if (!sets.length) return res.status(400).json({ error: "No fields to update." });
  values.push(id);
  db.prepare(`UPDATE projects SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Project not found." });
  res.json({ project: row });
});

// POST /api/projects/:id/assign (admin assigns employee)
router.post("/:id/assign", adminOnly, (req, res) => {
  const projectId = Number(req.params.id);
  const { employeeId, roleInProject } = req.body;
  if (!employeeId) return res.status(400).json({ error: "employeeId is required." });
  try {
    db.prepare("INSERT INTO project_assignments (project_id, employee_id, role_in_project) VALUES (?,?,?)").run(
      projectId,
      employeeId,
      roleInProject || "Contributor"
    );
  } catch (e) {
    return res.status(409).json({ error: "Employee is already assigned to this project." });
  }
  res.status(201).json({ ok: true });
});

// DELETE /api/projects/:id/assign/:employeeId (admin unassigns)
router.delete("/:id/assign/:employeeId", adminOnly, (req, res) => {
  db.prepare("DELETE FROM project_assignments WHERE project_id = ? AND employee_id = ?").run(req.params.id, req.params.employeeId);
  res.json({ ok: true });
});

module.exports = router;
