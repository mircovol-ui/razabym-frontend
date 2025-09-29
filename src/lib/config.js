// src/lib/config.js

// Nome app (facoltativo)
export const APP_NAME = "Razabym";

// Base URL del backend (senza trailing slash)
export const API_BASE =
  (import.meta.env.VITE_API_BASE || "http://localhost:3001").replace(/\/+$/, "");

// Chiave Maps (se ti serve anche lato client)
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

// Map ID (se vuoto la mappa funziona comunque)
export const GOOGLE_MAPS_MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "";

// Centro/zoom di default: Aosta
export const MAP_DEFAULT_CENTER = {
  lat: Number(import.meta.env.VITE_MAP_LAT) || 45.737,
  lng: Number(import.meta.env.VITE_MAP_LNG) || 7.322,
};
export const MAP_DEFAULT_ZOOM = Number(import.meta.env.VITE_MAP_ZOOM) || 12;

// Bounds Valle d'Aosta (per clamp geolocalizzazione)
export const VDA_BOUNDS = {
  latMin: 45.60,
  latMax: 45.90,
  lngMin: 6.90,
  lngMax: 7.70,
};

/* ---------- ALIAS per compatibilità con file esistenti ---------- */
// Alcuni file vecchi importano questi nomi: li rialiaso per non toccarli.
export const CENTER_AOSTA = MAP_DEFAULT_CENTER;
export const DEFAULT_CENTER = MAP_DEFAULT_CENTER;
export const DEFAULT_ZOOM = MAP_DEFAULT_ZOOM;
export const AOSTA_CENTER = MAP_DEFAULT_CENTER;
