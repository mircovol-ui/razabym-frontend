// src/components/ProposalCard.jsx
import { useState } from "react";
import { API_BASE } from "../lib/config";

export default function ProposalCard({ p, user, items, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function doAction(action, body = {}) {
    setLoading(true);
    setError("");
    try {
      let url = `${API_BASE}/api/proposals/${p._id}`;
      if (action === "accept") url += "/accept";
      else if (action === "reject") url += "/reject";
      else if (action === "archive") url += "/archive";
      else if (action === "counter") url += "/counter";
      else if (action === "message") url += "/messages";

      const res = await fetch(url, {
        method: action === "message" || action === "counter" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      onUpdate(data); // aggiorna la lista in Proposals.jsx
    } catch (e) {
      console.error(`[ProposalCard] ${action} error:`, e);
      setError("Errore: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="proposal-card">
      <h3>
        Proposta #{String(p._id).slice(-5)}{" "}
        <span className="status">({p.status})</span>
      </h3>

      {/* Ultimo messaggio */}
      {p.messages && p.messages.length > 0 && (
        <p className="last-message">
          Ultimo:{" "}
          {p.messages[p.messages.length - 1].from} →{" "}
          {p.messages[p.messages.length - 1].text}
        </p>
      )}

      {/* Pulsanti azione */}
      <div className="actions">
        <button
          disabled={loading}
          onClick={() => doAction("accept", { by: user })}
          className="btn btn-accept"
        >
          Accetta
        </button>
        <button
          disabled={loading}
          onClick={() =>
            doAction("reject", { by: user, message: "Non mi interessa" })
          }
          className="btn btn-reject"
        >
          Rifiuta
        </button>
        <button
          disabled={loading}
          onClick={() =>
            doAction("archive", { by: user })
          }
          className="btn btn-archive"
        >
          Archivia
        </button>
        <button
          disabled={loading}
          onClick={() =>
            doAction("counter", {
              by: user,
              itemsOffered: [],
              itemsRequested: [],
              message: "Ti propongo altro...",
            })
          }
          className="btn btn-counter"
        >
          Controproposta
        </button>
        <button
          disabled={loading}
          onClick={() =>
            doAction("message", {
              from: user,
              text: "Ciao! Vuoi sentirci in chat?",
            })
          }
          className="btn btn-chat"
        >
          Messaggio
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
