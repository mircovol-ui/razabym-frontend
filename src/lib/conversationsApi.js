// src/lib/conversationsApi.js
// Wrapper unico per creare/recuperare conversazioni.
// Regole: niente fetch "raw" nei componenti. Qui gestiamo errori, timeouts e parsing.

const API_BASE =
  (import.meta && import.meta.env && import.meta.env.VITE_API_BASE) ||
  "http://localhost:3001";

/* ============== helpers ============== */
const norm = (v) => String(v || "").trim().toLowerCase();

function withTimeout(ms, promise) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    promise
      .then((v) => {
        clearTimeout(t);
        resolve(v);
      })
      .catch((e) => {
        clearTimeout(t);
        reject(e);
      });
  });
}

async function http(url, opts = {}, timeoutMs = 12000) {
  const res = await withTimeout(timeoutMs, fetch(url, opts));
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const body = isJson ? await res.json().catch(() => ({})) : await res.text();

  if (!res.ok) {
    const msg =
      (isJson && body && (body.error || body.message)) ||
      `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

/* ============== API ============== */

/**
 * ensureConversation({ from, to, itemId?, itemTitle?, note? })
 * - Idempotente: se esiste la conversazione A↔B ritorna quella, altrimenti la crea.
 * - Ritorna: { conversationId }
 */
export async function ensureConversation({ from, to, itemId = null, itemTitle = "", note = "" }) {
  const payload = { from: norm(from), to: norm(to) };
  if (itemId) payload.itemId = itemId;
  if (itemTitle) payload.itemTitle = itemTitle;
  if (note) payload.note = note;

  return http(`${API_BASE}/api/conversations/ensure`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/**
 * getConversation(conversationId)
 * - Comodo per debug e per ScambioView iniziale.
 */
export async function getConversation(conversationId) {
  const id = String(conversationId || "").trim();
  if (!id) throw new Error("conversationId mancante");
  return http(`${API_BASE}/api/conversations/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * archiveConversation(conversationId)
 * - Archivia la conversazione (non la cancella).
 */
export async function archiveConversation(conversationId) {
  const id = String(conversationId || "").trim();
  if (!id) throw new Error("conversationId mancante");
  return http(`${API_BASE}/api/conversations/${id}/archive`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
}

/* ============== UX helpers (opzionali) ============== */

/**
 * openChatAfterInterest({ currentUser, ownerUser, item })
 * - Pattern consigliato da usare in Bazar.jsx:
 *   1) chiama ensureConversation
 *   2) ritorna l'id per fare navigate("/scambio/:id")
 * - Non tocca lo stato UI (lo fa il componente chiamante).
 */
export async function openChatAfterInterest({ currentUser, ownerUser, item }) {
  if (!currentUser || !ownerUser) throw new Error("currentUser/ownerUser mancanti");
  if (norm(currentUser) === norm(ownerUser)) {
    const err = new Error("Non puoi interessarti a un tuo oggetto");
    err.code = "SELF_INTEREST";
    throw err;
  }

  const { conversationId } = await ensureConversation({
    from: currentUser,
    to: ownerUser,
    itemId: item?.id || item?._id || null,
    itemTitle: item?.title || item?.name || "",
    note: "Manifestazione di interesse (dal Bazar).",
  });

  if (!conversationId) throw new Error("conversationId assente dalla risposta");
  return conversationId;
}

export default {
  ensureConversation,
  getConversation,
  archiveConversation,
  openChatAfterInterest,
};
