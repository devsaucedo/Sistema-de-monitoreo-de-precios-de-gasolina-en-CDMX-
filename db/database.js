const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "gasolina.db");
const db = new Database(DB_PATH);

function initDb() {
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
  db.exec(schema);
  console.log("Base de datos inicializada en:", DB_PATH);
}

module.exports = { db, initDb };
