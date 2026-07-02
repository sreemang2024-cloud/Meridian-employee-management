const express = require("express");
const db = require("../db/db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

// GET /api/announcements
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM announcements ORDER BY posted_on DESC LIMIT 20").all();
  res.json({ announcements: rows });
});

// POST /api/announcements (admin only)
router.post("/", adminOnly, (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: "Title and body are required." });
  const info = db.prepare("INSERT INTO announcements (title, body, posted_by) VALUES (?,?,?)").run(title, body, req.user.id);
  const row = db.prepare("SELECT * FROM announcements WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ announcement: row });
});

module.exports = router;
