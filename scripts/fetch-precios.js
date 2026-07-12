/**
 * Monitor de precios de gasolina en CDMX
 * Fuente: datos oficiales y públicos de la CRE (Comisión Reguladora de Energía) vía gob.mx
 *
 * Este script:
 *  1. Descarga el listado nacional de estaciones de servicio (nombre, ubicación)
 *  2. Descarga los precios vigentes por estación
 *  3. Filtra solo las estaciones ubicadas en CDMX
 *  4. Guarda todo en SQLite, con la fecha de consulta, para poder comparar
 *     la evolución del precio día a día
 *
 * Uso: node scripts/fetch-precios.js
 * (Se recomienda correrlo una vez al día para construir historial real)
 */

const { db, initDb } = require("../db/database");
const { obtenerEstaciones, obtenerPrecios, esCDMX } = require("./cre");

async function main() {
  initDb();

  console.log("Descargando listado de estaciones (CRE)...");
  const estaciones = await obtenerEstaciones();
  console.log(`  ${estaciones.length} estaciones a nivel nacional`);

  console.log("Descargando precios vigentes (CRE)...");
  const precios = await obtenerPrecios();
  const preciosPorId = new Map(precios.map((p) => [p.place_id, p]));
  console.log(`  ${precios.length} registros de precios`);

  const estacionesCDMX = estaciones.filter((e) => {
    const lat = parseFloat(e.location?.y);
    const lon = parseFloat(e.location?.x);
    return !isNaN(lat) && !isNaN(lon) && esCDMX(lat, lon);
  });
  console.log(`  ${estacionesCDMX.length} estaciones dentro de CDMX`);

  if (estacionesCDMX.length === 0) {
    console.log("No se encontraron estaciones en CDMX. Revisa el bounding box o el formato de respuesta de la API.");
    return;
  }

  const insertEstacion = db.prepare(
    "INSERT OR IGNORE INTO estaciones (place_id, nombre, lat, lon) VALUES (?, ?, ?, ?)"
  );
  const getEstacionId = db.prepare("SELECT id FROM estaciones WHERE place_id = ?");
  const insertPrecio = db.prepare(`
    INSERT INTO precios (estacion_id, fecha_consulta, precio_regular, precio_premium, precio_diesel)
    VALUES (?, ?, ?, ?, ?)
  `);

  const fechaConsulta = new Date().toISOString().slice(0, 10);
  let guardadas = 0;

  const transaction = db.transaction(() => {
    for (const est of estacionesCDMX) {
      const lat = parseFloat(est.location?.y);
      const lon = parseFloat(est.location?.x);
      insertEstacion.run(est.place_id, est.name, lat, lon);
      const row = getEstacionId.get(est.place_id);
      if (!row) continue;

      const precio = preciosPorId.get(est.place_id);
      if (!precio) continue;

      insertPrecio.run(row.id, fechaConsulta, precio.regular, precio.premium, precio.diesel);
      guardadas++;
    }
  });
  transaction();

  console.log(`\nListo. ${guardadas} registros de precio guardados para ${fechaConsulta}.`);
  console.log("Corre 'npm run server' para ver el dashboard, o 'npm run export' para el CSV de Power BI.");
}

main().catch((err) => {
  console.error("Error general:", err.response?.status, err.message);
  process.exit(1);
});
