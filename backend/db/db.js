const path = require("path");
const fs = require("fs");
const { DatabaseSync } = require("node:sqlite"); // Node >= 22.5 built-in SQLite, no native build step required

const DB_PATH = path.join(__dirname, "ems.sqlite3");
const isNew = !fs.existsSync(DB_PATH);

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = ON");

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
db.exec(schema);

// Minimal transaction helper to mirror better-sqlite3's db.transaction(fn) API.
db.transaction = (fn) => (...args) => {
  db.exec("BEGIN");
  try {
    const result = fn(...args);
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
};

if (isNew) {
  // eslint-disable-next-line no-console
  console.log("Initialized new database at", DB_PATH);
}

module.exports = db;
