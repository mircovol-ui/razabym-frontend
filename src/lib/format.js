// src/lib/format.js
import { API_BASE } from "./config";

/* -------------------- numeri & coordinate -------------------- */
export const toNum = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export function toCoordNumber(v) {
  const n = toNum(v);
  return n === null ? null : +n.toFixed(6);
}

export function normCoordInput(val, kind) {
  if (val === null || val === undefined) return "";
  let s = String(val).trim().replace(",", ".");
  s = s.replace(/[^0-9.\-]/g, "");
  const parts = s.split(".");
  if (parts.length > 2) s = parts.shift() + "." + parts.join("");
  s = s.replace(/(?!^)-/g, "");
  const n = parseFloat(s);
  if (!Number.isNaN(n) && kind) {
    let c = n;
    if (kind === "lat") c = Math.max(-90, Math.min(90, n));
    if (kind === "lng") c = Math.max(-180, Math.min(180, n));
    s = String(c);
  }
  return s;
}

export function fmtCoord(v) {
  const n = toNum(v);
  if (n === null) return "—";
  return n.toFixed(5);
}

/* -------------------- immagini & testo -------------------- */

function isFrontendAsset(p) {
  return p.startsWith("/assets/") || p.startsWith("/img/") || p.startsWith("/images/");
}

// URL assoluto robusto + encode (spazi, accenti)
export function toAbsImageUrl(src) {
  if (!src) return "";
  if (typeof src !== "string") src = String(src);

  let p = src.trim().replace(/\\/g, "/").replace(/^"+|"+$/g, "");

  // già assoluto o data/blob
  if (/^(https?:\/\/|data:|blob:)/i.test(p)) {
    try { return encodeURI(p); } catch { return p; }
  }

  if (p.startsWith("./")) p = p.slice(2);
  if (!p.startsWith("/")) p = `/${p}`;

  if (isFrontendAsset(p)) {
    try { return encodeURI(p); } catch { return p; }
  }

  const url = `${API_BASE}${p}`.replace(/([^:]\/)\/+/g, "$1");
  try { return encodeURI(url); } catch { return url; }
}

// fallback per categoria/stato
export function fallbackImageByStatus(status) {
  const t = String(status || "").toLowerCase();
  if (t.includes("ripar")) return "/assets/marker-riparare.svg";
  if (t.includes("don") || t.includes("gratis")) return "/assets/marker-dono.svg";
  return "/assets/marker-baratto.svg";
}

// prende immagine migliore; se manca -> fallback di categoria
export function pickImage(item) {
  if (!item) return fallbackImageByStatus(item?.status);

  const pool = [];

  // ✅ PRIORITÀ MASSIMA: imageUrl
  if (item.imageUrl) pool.push(item.imageUrl);

  // array standard
  if (Array.isArray(item.images))   pool.push(...item.images);
  if (Array.isArray(item.photos))   pool.push(...item.photos);
  if (Array.isArray(item.pictures)) pool.push(...item.pictures);

  // altri campi vari
  pool.push(item.image, item.imageURL, item.img, item.photo, item.picture);

  let raw = pool.find(Boolean);
  if (raw && typeof raw === "object") {
    raw =
      raw.secure_url ||
      raw.url ||
      raw.path ||
      raw.Location ||
      raw.src ||
      raw.href ||
      raw.key ||
      raw.filename;
  }

  if (raw) {
    const abs = toAbsImageUrl(raw);
    if (abs) return abs;
  }
  return fallbackImageByStatus(item?.status);
}

export function prettyStatus(s) {
  if (!s) return "pending"; // meglio "pending" per coerenza badge
  const t = String(s).trim().toLowerCase();

  // Stati "proposta"
  if (t === "accepted" || t === "accettato" || t === "accettata") return "accepted";
  if (t === "rejected" || t === "rifiutato" || t === "rifiutata") return "rejected";
  if (t === "archived" || t === "archiviato" || t === "archiviata") return "archived";
  if (t === "pending"  || t === "in attesa") return "pending";

  // Stati "oggetto"
  if (t.includes("ripar")) return "da riparare";
  if (t.includes("don") || t.includes("gratis")) return "dono";
  if (t.includes("scambio") || t.includes("baratto")) return "baratto";

  // fallback: rimanda l'originale normalizzato
  return t;
}


export function normalizeStatus(s) {
  if (!s) return "";
  const t = String(s).trim().toLowerCase();
  if (t.includes("ripar")) return "riparare";
  if (t.includes("don") || t.includes("gratis")) return "donazione";
  if (t.includes("scambio") || t.includes("baratto")) return "baratto";
  return t;
}

export function shortId(id, left = 6, right = 4) {
  if (!id) return "—";
  const s = String(id);
  if (s.length <= left + right + 3) return s;
  return `${s.slice(0, left)}...${s.slice(-right)}`;
}
