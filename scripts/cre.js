const axios = require("axios");
const xml2js = require("xml2js");

// Endpoints públicos y oficiales (gob.mx / CRE) — no requieren API key ni registro.
const PLACES_URL = "https://publicacionexterna.azurewebsites.net/publicaciones/places";
const PRICES_URL = "https://publicacionexterna.azurewebsites.net/publicaciones/prices";

const parser = new xml2js.Parser({ explicitArray: false, mergeAttrs: true });

async function fetchXml(url) {
  const response = await axios.get(url, {
    headers: { Accept: "application/xml, text/xml" },
    responseType: "text",
    timeout: 30000,
  });
  return parser.parseStringPromise(response.data);
}

// Descarga el listado de estaciones (nombre, ubicación) a nivel nacional
async function obtenerEstaciones() {
  const parsed = await fetchXml(PLACES_URL);
  const places = parsed?.places?.place || [];
  return Array.isArray(places) ? places : [places];
}

// Descarga los precios vigentes (regular, premium, diésel) por estación
async function obtenerPrecios() {
  const parsed = await fetchXml(PRICES_URL);
  const places = parsed?.places?.place || [];
  const lista = Array.isArray(places) ? places : [places];

  // Normaliza gas_price (puede venir como array de 3 objetos type=regular/premium/diesel)
  return lista.map((p) => {
    const precios = { place_id: p.place_id, regular: null, premium: null, diesel: null };
    const gasPrices = Array.isArray(p.gas_price) ? p.gas_price : [p.gas_price].filter(Boolean);
    for (const gp of gasPrices) {
      if (!gp) continue;
      const tipo = gp.type;
      const valor = parseFloat(gp._ ?? gp);
      if (tipo === "regular") precios.regular = valor;
      if (tipo === "premium") precios.premium = valor;
      if (tipo === "diesel") precios.diesel = valor;
    }
    return precios;
  });
}

// Bounding box aproximado de la Ciudad de México
const CDMX_BOUNDS = { latMin: 19.04, latMax: 19.60, lonMin: -99.37, lonMax: -98.93 };

function esCDMX(lat, lon) {
  return (
    lat >= CDMX_BOUNDS.latMin &&
    lat <= CDMX_BOUNDS.latMax &&
    lon >= CDMX_BOUNDS.lonMin &&
    lon <= CDMX_BOUNDS.lonMax
  );
}

module.exports = { obtenerEstaciones, obtenerPrecios, esCDMX };
