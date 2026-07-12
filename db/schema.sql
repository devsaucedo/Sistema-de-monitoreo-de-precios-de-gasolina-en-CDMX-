-- Esquema: Monitor de precios de gasolina en CDMX (fuente: CRE / gob.mx)

CREATE TABLE IF NOT EXISTS estaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id TEXT NOT NULL UNIQUE,   -- ID oficial de la CRE
    nombre TEXT NOT NULL,
    lat REAL,
    lon REAL
);

CREATE TABLE IF NOT EXISTS precios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    estacion_id INTEGER NOT NULL,
    fecha_consulta TEXT NOT NULL,     -- Fecha en que corrimos el script (para ver evolución en el tiempo)
    precio_regular REAL,
    precio_premium REAL,
    precio_diesel REAL,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id)
);

CREATE INDEX IF NOT EXISTS idx_precios_fecha ON precios(fecha_consulta);

-- Vista para Power BI: promedio diario de precios en CDMX
CREATE VIEW IF NOT EXISTS vw_precio_promedio_diario AS
SELECT
    p.fecha_consulta,
    ROUND(AVG(p.precio_regular), 2) AS promedio_regular,
    ROUND(AVG(p.precio_premium), 2) AS promedio_premium,
    ROUND(AVG(p.precio_diesel), 2) AS promedio_diesel,
    ROUND(MIN(p.precio_regular), 2) AS min_regular,
    ROUND(MAX(p.precio_regular), 2) AS max_regular,
    COUNT(DISTINCT p.estacion_id) AS num_estaciones
FROM precios p
WHERE p.precio_regular > 0
GROUP BY p.fecha_consulta;
