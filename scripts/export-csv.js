/**
 * Exporta los precios a CSV para conectarlos en Power BI.
 * Uso: node scripts/export-csv.js
 */
const fs = require("fs");
const path = require("path");
const { db } = require("../db/database");

const rows = db.prepare(`
  SELECT
    e.nombre AS estacion,
    e.lat,
    e.lon,
    p.fecha_consulta,
    p.precio_regular,
    p.precio_premium,
    p.precio_diesel
  FROM precios p
  JOIN estaciones e ON e.id = p.estacion_id
  ORDER BY p.fecha_consulta, e.nombre
`).all();

if (rows.length === 0) {
  console.log("No hay datos todavía. Corre primero: node scripts/fetch-precios.js");
  process.exit(0);
}

const headers = Object.keys(rows[0]);
const csvLines = [
  headers.join(","),
  ...rows.map((r) => headers.map((h) => `"${String(r[h]).replace(/"/g, '""')}"`).join(",")),
];

const outPath = path.join(__dirname, "..", "precios_gasolina_cdmx.csv");
fs.writeFileSync(outPath, csvLines.join("\n"), "utf-8");
console.log(`Exportado: ${outPath} (${rows.length} filas)`);
console.log("En Power BI: Obtener datos -> Texto/CSV -> selecciona este archivo.");
