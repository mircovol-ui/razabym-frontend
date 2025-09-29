import { useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../lib/config.js";

/** Legge utente corrente */
function getCurrentUser() {
  return (
    localStorage.getItem("rz_user_id") ||
    localStorage.getItem("user") ||
    localStorage.getItem("username") ||
    "sconosciuto"
  );
}

export default function InterestHandler({ targetUser, items }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [matchInfo, setMatchInfo] = useState(null);

  async function sendInterest() {
    try {
      setLoading(true);
      setError("");
      setMatchInfo(null);

      const res = await fetch(`${API_BASE}/api/interests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: getCurrentUser(),
          to: targetUser,
          items,
          message: "Mi interessa questo oggetto!",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore generico");

      if (data.match && data.conversation?._id) {
        setMatchInfo({
          conversationId: data.conversation._id,
          other: targetUser,
        });
      }
    } catch (err) {
      setError(err.message || "Errore di rete");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={s.box}>
      {!matchInfo ? (
        <>
          <button
            onClick={sendInterest}
            disabled={loading}
            style={s.btn}
          >
            {loading ? "Invio..." : "💜 Mi interessa"}
          </button>
          {error && <div style={s.error}>{error}</div>}
        </>
      ) : (
        <div style={s.alert}>
          🎉 Hai un match con {matchInfo.other}! <br />
          <Link to={`/conversations/${matchInfo.conversationId}`}>
            <button style={s.chatBtn}>Apri chat</button>
          </Link>
        </div>
      )}
    </div>
  );
}

/* ------------------- Styles ------------------- */
const s = {
  box: { marginTop: 12 },
  btn: {
    padding: "8px 14px",
    borderRadius: 8,
    border: "none",
    background: "#6D28D9",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
  error: { color: "#DC2626", marginTop: 8, fontWeight: 600 },
  alert: {
    padding: 12,
    borderRadius: 10,
    border: "1px solid #ddd",
    background: "#f0f9ff",
    marginTop: 8,
    fontSize: 14,
  },
  chatBtn: {
    marginTop: 6,
    padding: "6px 12px",
    borderRadius: 8,
    border: "none",
    background: "#f59e0b",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
};
