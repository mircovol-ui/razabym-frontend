// src/lib/api.js
import { API_BASE } from "./config";

/* ----------------------- Helpers ----------------------- */
async function jsonOrThrow(res, what = "richiesta") {
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`${what} • HTTP ${res.status} ${res.statusText} ${txt ? "• " + txt : ""}`);
  }
  return res.json();
}

/* ======================== ITEMS ======================== */
export const getItems = async () => {
  const r = await fetch(`${API_BASE}/api/items`);
  return jsonOrThrow(r, "caricamento items");
};

export const addItem = async (payload) => {
  const r = await fetch(`${API_BASE}/api/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return jsonOrThrow(r, "creazione item");
};

/* ====================== PROPOSALS ====================== */
export const getProposals = async (user) => {
  const r = await fetch(`${API_BASE}/api/proposals?participant=${encodeURIComponent(user)}`);
  return jsonOrThrow(r, "caricamento proposte");
};

export const getProposalById = async (id) => {
  const r = await fetch(`${API_BASE}/api/proposals/${id}`);
  return jsonOrThrow(r, "caricamento proposta");
};

export const createProposal = async (payload) => {
  const r = await fetch(`${API_BASE}/api/proposals`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return jsonOrThrow(r, "creazione proposta");
};

export const acceptProposal = async (id, by) => {
  const r = await fetch(`${API_BASE}/api/proposals/${id}/accept`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ by }),
  });
  return jsonOrThrow(r, "accettazione proposta");
};

export const rejectProposal = async (id, by) => {
  const r = await fetch(`${API_BASE}/api/proposals/${id}/reject`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ by }),
  });
  return jsonOrThrow(r, "rifiuto proposta");
};

export const counterProposal = async (id, payload) => {
  // IMPORTANT: il backend espone POST su /counter
  const r = await fetch(`${API_BASE}/api/proposals/${id}/counter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload), // { by, itemsOffered, itemsRequested, message }
  });
  return jsonOrThrow(r, "controproposta");
};

export const sendProposalMessage = async (id, from, text) => {
  const r = await fetch(`${API_BASE}/api/proposals/${id}/message`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from, text }),
  });
  return jsonOrThrow(r, "invio messaggio proposta");
};

/* ===================== INTERESTS (NEW) ===================== */
export const InterestsAPI = {
  // Crea una manifestazione di interesse e sblocca la chat lato backend
  create: async ({ from, to, items = [], message = "Manifestazione interesse" }) => {
    const r = await fetch(`${API_BASE}/api/interests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, items, message }),
    });
    return jsonOrThrow(r, "creazione interesse");
  },

  // Lista interessi dove l'utente è coinvolto (inbox interessi)
  listByParticipant: async (participant) => {
    const url = `${API_BASE}/api/interests?participant=${encodeURIComponent(participant)}`;
    const r = await fetch(url);
    return jsonOrThrow(r, "lista interessi");
  },
};

/* ================== CONVERSATIONS (NEW) ================== */
export const ConversationsAPI = {
  // Conversazioni che coinvolgono l'utente
  listByParticipant: async (participant) => {
    const r = await fetch(
      `${API_BASE}/api/conversations?participant=${encodeURIComponent(participant)}`
    );
    return jsonOrThrow(r, "lista conversazioni");
  },

  // Dettaglio conversazione
  getById: async (id) => {
    const r = await fetch(`${API_BASE}/api/conversations/${id}`);
    return jsonOrThrow(r, "caricamento conversazione");
  },

  // Invia un messaggio in chat
  sendMessage: async (conversationId, from, text) => {
    const r = await fetch(`${API_BASE}/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, text }),
    });
    return jsonOrThrow(r, "invio messaggio chat");
  },
};
