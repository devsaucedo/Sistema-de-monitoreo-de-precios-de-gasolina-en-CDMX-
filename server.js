const express = require("express");
const path = require("path");
const { db, initDb } = require("./db/database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

// Resumen diario (promedios, min, max) — consume la vista SQL
app.get("/api/resumen", (req, res) => {
  const rows = db.prepare("SELECT * FROM vw_precio_promedio_diario ORDER BY fecha_consulta").all();
  res.json(rows);
});

// Últimos registros por estación (para tabla de detalle)
app.get("/api/precios", (req, res) => {
  const rows = db
    .prepare(
      `SELECT e.nombre AS estacion, p.fecha_consulta, p.precio_regular, p.precio_premium, p.precio_diesel
       FROM precios p
       JOIN estaciones e ON e.id = p.estacion_id
       ORDER BY p.fecha_consulta DESC, p.precio_regular DESC
       LIMIT 100`
    )
    .all();
  res.json(rows);
});

initDb();
app.listen(PORT, () => {
  console.log(`Dashboard corriendo en http://localhost:${PORT}`);
});
