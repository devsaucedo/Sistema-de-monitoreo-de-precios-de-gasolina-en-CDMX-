<<<<<<< HEAD
# ⛽ Monitor de precios de gasolina en CDMX

Proyecto que descarga precios reales y públicos de gasolina (regular, premium, diésel)
en estaciones de servicio de la Ciudad de México, usando la fuente de datos oficial y
gratuita de la **CRE (Comisión Reguladora de Energía)**, y visualiza la evolución
diaria del precio promedio.

**Stack:** Node.js (JavaScript) · SQLite (SQL) · HTML/CSS · Power BI

## ¿Qué hace?

1. Descarga el listado nacional de estaciones de servicio (`places`) y sus precios
   vigentes (`prices`) desde el portal público de datos abiertos de la CRE/gob.mx —
   **sin necesidad de API key ni registro**.
2. Filtra solo las estaciones ubicadas en la Ciudad de México (por coordenadas).
3. Guarda los precios en **SQLite**, junto con la fecha de consulta — cada vez que
   corres el script se agrega un nuevo snapshot, construyendo un historial real.
4. Expone un **dashboard en HTML** (vía Express) con el promedio diario.
5. Exporta a **CSV** para conectar y visualizar en **Power BI**.

## Fuente de datos

Datos oficiales reportados por los permisionarios de venta al público de gasolinas y
diésel ante la CRE, conforme al Acuerdo Núm. A/041/2018 (Diario Oficial de la
Federación). Portal oficial: https://www.gob.mx/cre/articulos/precios-vigentes-de-gasolinas-y-diesel

## Cómo correrlo

### 1. Instalar dependencias
```bash
npm install
```

### 2. Obtener los datos del día
```bash
npm run fetch
```
Esto descarga las estaciones y precios vigentes, filtra CDMX y guarda todo en `db/gasolina.db`.

**Importante:** para tener una tendencia real que mostrar en entrevista, corre este
comando **una vez al día durante varios días** (puedes automatizarlo con una tarea
programada / cron). Con 5-7 días de datos ya tienes una gráfica de tendencia con
información real.

### 3. Ver el dashboard local
```bash
npm run server
```
Abre http://localhost:3000

### 4. Exportar a CSV para Power BI
```bash
npm run export
```
Genera `precios_gasolina_cdmx.csv`. En Power BI: **Obtener datos → Texto/CSV**.
Con esto puedes armar: evolución del precio promedio por día, comparativa regular
vs. premium vs. diésel, y estaciones más caras/baratas.

## Estructura del proyecto

```
gas-price-monitor/
├── db/
│   ├── schema.sql        # Esquema de la base de datos (SQL)
│   └── database.js       # Conexión e inicialización de SQLite
├── scripts/
│   ├── cre.js             # Cliente de la API pública de la CRE (XML)
│   ├── fetch-precios.js   # Script principal: descarga y guarda los precios
│   └── export-csv.js      # Exporta los datos para Power BI
├── public/
│   └── index.html         # Dashboard web (HTML/JS)
├── server.js               # Servidor Express
└── README.md
```

## Notas técnicas

- El filtro de CDMX se hace por bounding box de coordenadas (lat 19.04–19.60,
  lon -99.37 a -98.93). Es una aproximación razonable; algunas estaciones en el
  borde del Estado de México podrían colarse o quedar fuera.
- Si `npm run fetch` da error de red, verifica tu conexión a internet — el
  endpoint es público pero puede tener limitantes de tráfico en horas pico.
- Los precios se actualizan oficialmente 6 veces al día (1:00, 6:00, 8:00, 11:00,
  15:00, 19:00 hrs), así que correr el script más de una vez al día es válido si
  quieres capturar variaciones intradía.
=======
# Sistema-de-monitoreo-de-precios-de-gasolina-en-CDMX-
un sistema de monitoreo de precios de gasolina en CDMX (Node.js, SQLite, Power BI) que consume datos oficiales de la CRE vía XML, procesando y almacenando el histórico de más de 700 estaciones de servicio para analizar tendencias de precio por zona y tipo de combustible.
>>>>>>> b9e5d186f816dc88d962fa0a952775d2afd6c106
