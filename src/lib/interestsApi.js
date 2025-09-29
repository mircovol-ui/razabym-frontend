// src/lib/interestsApi.js
// API helper robusto per interessi (POST/DELETE)
// Invia sinonimi dei campi per adattarsi al backend esistente.

const API_BASE =
  (import.meta?.env?.VITE_API_BASE?.trim?.() || "").replace(/\/+$/,"") ||
  "http://localhost:3001";

// Utente corrente: legge ciò che usi nel progetto (puoi cambiarlo se serve)
function getCurrentUser() {
  return String(localStorage.getItem("rz_current_user") || "utente1");
}

// Utility: risposta JSON oppure testo
async function readJsonSafe(res) {
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    try { return await res.json(); } catch { return {}; }
  }
  const t = await res.text();
  try { return JSON.parse(t); } catch { return { message: t }; }
}

// Lato server potrebbe voler "from"/"fromUser"/"user", "to"/"toUser"/"owner",
// "itemId"/"item"/"items", ecc. Qui inviamo tutto in modo tollerante.
export async function addInterest(itemId, ownerUser, message = "Manifestazione interesse") {
  const from = getCurrentUser();
  const payload = {
    // chi invia
    from, fromUser: from, user: from,
    // destinatario
    to: ownerUser, toUser: ownerUser, owner: ownerUser,
    // oggetto/i
    itemId, item: itemId, items: [itemId],
    // extra
    type: "interest",
    message,
  };

  const res = await fetch(`${API_BASE}/api/interests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  if (!res.ok) {
    const data = await readJsonSafe(res);
    const msg = data?.message || data?.error || `HTTP ${res.status}`;
    throw new Error(`addInterest: ${msg}`);
  }

  const data = await readJsonSafe(res);
  // Ci aspettiamo eventualmente: { interestId?, conversationId? }
  return data || {};
}

export async function removeInterest(itemId, ownerUser) {
  const from = getCurrentUser();
  const payload = {
    from, fromUser: from, user: from,
    to: ownerUser, toUser: ownerUser, owner: ownerUser,
    itemId, item: itemId, items: [itemId],
    type: "interest",
  };

  const res = await fetch(`${API_BASE}/api/interests`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  if (!res.ok) {
    const data = await readJsonSafe(res);
    const msg = data?.message || data?.error || `HTTP ${res.status}`;
    throw new Error(`removeInterest: ${msg}`);
  }

  const data = await readJsonSafe(res);
  return data || {};
}
