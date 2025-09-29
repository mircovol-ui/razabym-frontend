// src/lib/authFetch.js
import { auth } from "./firebase";

/**
 * authFetch - fetch con supporto Firebase ID token e fallback email.
 * - Se l'utente è loggato: aggiunge Authorization: Bearer <token>.
 * - In ogni caso, se noto, aggiunge x-user-email (da Firebase o localStorage 'rz_user_email').
 * - Non forza "Content-Type" se stai inviando FormData.
 */
export async function authFetch(url, options = {}) {
  let token = null;
  let email = null;

  const user = auth?.currentUser || null;

  if (user) {
    try {
      token = await user.getIdToken(true); // forceRefresh per sicurezza
      email = user.email || null;
    } catch (_e) {
      // niente panico: user presente ma token non ottenuto, usiamo solo email
      email = user?.email || null;
    }
  }

  if (!email) {
    try {
      const lsEmail = localStorage.getItem("rz_user_email");
      if (lsEmail) email = lsEmail;
    } catch {
      /* ignore */
    }
  }

  // Prepara headers senza rompere FormData
  const headers = new Headers(options.headers || {});
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (email && !headers.has("x-user-email")) {
    headers.set("x-user-email", email);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = res.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await res.json().catch(() => ({})) : await res.text();

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.body = payload;
    throw err;
  }

  return payload;
}

// Esportiamo sia named che default, così qualsiasi import funziona.
export default authFetch;
