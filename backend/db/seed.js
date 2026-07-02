/**
 * Seeds the database with baseline departments and one admin account.
 * Run once: npm run seed
 */
require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./db");

const departments = ["Engineering", "Design", "Human Resources", "Finance", "Operations", "Marketing"];

const insertDept = db.prepare("INSERT OR IGNORE INTO departments (name) VALUES (?)");
const tx = db.transaction((depts) => {
  depts.forEach((d) => insertDept.run(d));
});
tx(departments);

const adminEmail = "admin@ems.local";
const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail);

if (!existing) {
  const hash = bcrypt.hashSync("Admin@123", 10);
  db.prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')").run(adminEmail, hash);
  console.log("Seeded admin account -> email: admin@ems.local  password: Admin@123");
} else {
  console.log("Admin account already exists, skipping.");
}

console.log("Seed complete.");
