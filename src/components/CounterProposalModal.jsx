// src/components/CounterProposalModal.jsx
import { useState } from "react";
import { API_BASE } from "../lib/config";

/**
 * Modale per inserire una controproposta
 * Props:
 * - open (bool) → se true mostra la modale
 * - onClose (fn) → callback per chiudere
 * - proposalId (string) → ID proposta da controproporre
 */
export default function CounterProposalModal({ open, onClose, proposalId }) {
  const [items, setItems] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const body = {
        offeredItems: items
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        message: message.trim(),
      };

      const r = await fetch(`${API_BASE}/api/proposals/${proposalId}/counter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!r.ok) {
        const t = await r.text();
        throw new Error(t || "Errore nella controproposta");
      }

      setSuccess(true);
      setItems("");
      setMessage("");
    } catch (err) {
      setError(err.message || "Errore imprevisto");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 20,
          width: "90%",
          maxWidth: 480,
          boxShadow: "0 6px 20px rgba(0,0,0,.25)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Fai una controproposta</h2>
        <p style={{ fontSize: 14, color: "#555" }}>
          Proposta di riferimento: <b>{proposalId}</b>
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600 }}>
              ID oggetti che offri (separati da virgola)
            </label>
            <input
              type="text"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="es: 68ae070219184beb46aae529, 68ae06b019184beb46aae51d"
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #ddd",
                borderRadius: 8,
              }}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Messaggio</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Scrivi un messaggio per accompagnare la controproposta"
              rows={3}
              style={{
                width: "100%",
                padding: "8px 10px",
                border: "1px solid #ddd",
                borderRadius: 8,
                resize: "vertical",
              }}
            />
          </div>

          {error && (
            <div style={{ color: "red", fontSize: 13 }}>
              ❌ Errore: {error}
            </div>
          )}
          {success && (
            <div style={{ color: "green", fontSize: 13 }}>
              ✅ Controproposta inviata con successo
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid #ddd",
                background: "#f9fafb",
                cursor: "pointer",
              }}
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "none",
                background: "#6D28D9",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Invio..." : "Invia controproposta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
