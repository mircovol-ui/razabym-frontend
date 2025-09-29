// src/lib/fetchWithAuth.js
import { auth } from "./firebase";

/**
 * fetchWithAuth - wrapper per fetch con token Firebase
 *
 * @param {string} url - endpoint (può essere /api/…)
 * @param {object} options - fetch options (method, body, headers…)
 */
export async function fetchWithAuth(url, options = {}) {
  let token = null;
  const user = auth.currentUser;

  if (user) {
    // Recupera ID token di Firebase
    token = await user.getIdToken(/* forceRefresh = */ true);
  }

  const headers = {
    ...(options.headers || {}),
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status} - ${text}`);
  }

  return res.json();
}
