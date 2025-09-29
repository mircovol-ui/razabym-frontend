import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/ItemDetail.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";
const LS_KEYS = ["razabym.user", "rz_current_user", "rz_user_id", "user", "username"];

function readUser() {
  let email = "";
  try {
    const raw = localStorage.getItem("razabym.auth");
    if (raw) {
      const parsed = JSON.parse(raw);
      email = parsed.email || "";
    }
  } catch (_) {}
  if (!email) {
    for (const k of LS_KEYS) {
      const v = localStorage.getItem(k);
      if (v && String(v).trim()) {
        email = String(v).trim();
        break;
      }
    }
  }
  return { email: email.toLowerCase() };
}

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --- fetch del singolo oggetto ---
  useEffect(() => {
    let stop = false;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const r = await fetch(`${API_BASE}/api/items/${id}`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        if (!stop) setItem(j);
      } catch (e) {
        if (!stop) setError(String(e.message || e));
      } finally {
        if (!stop) setLoading(false);
      }
    })();
    return () => (stop = true);
  }, [id]);

  // ---- UI ----
  if (loading) {
    return <div className="itemdetail-wrapper">Caricamento in corso...</div>;
  }
  if (error || !item) {
    return (
      <div className="itemdetail-wrapper">
        <div className="itemdetail-error">
          Errore: oggetto non trovato o server non disponibile.
          <div style={{ marginTop: 12 }}>
            <button className="btn-secondary" onClick={() => navigate(-1)}>
              Torna indietro
            </button>
          </div>
        </div>
      </div>
    );
  }

  const status = (item.status || "").toLowerCase();
  const statusClass =
    status === "baratto"
      ? "status-badge violet"
      : status === "dono"
      ? "status-badge green"
      : "status-badge orange";

  const me = readUser();
  const ownerEmail = String(item.ownerEmail || item.owner || item.username || "").toLowerCase();
  const mine = me.email && ownerEmail === me.email;

  return (
    <div className="itemdetail-wrapper">
      <div className="itemdetail-card">
        {/* Immagine */}
        <div className="itemdetail-imagebox">
          {item.imageUrl ? (
            <img className="itemdetail-image" src={item.imageUrl} alt={item.title} />
          ) : (
            <div className="itemdetail-image itemdetail-empty">Nessuna immagine</div>
          )}
        </div>

        {/* Contenuti */}
        <div className="itemdetail-content">
          <h1 className="itemdetail-title">{item.title || "—"}</h1>
          <p className="itemdetail-description">{item.description || "—"}</p>

          <div className="itemdetail-status">
            <span className={statusClass}>{item.status || "—"}</span>
          </div>

          <div className="itemdetail-meta" style={{ marginTop: 12 }}>
            <div>
              <strong>Proprietario:</strong> {ownerEmail || "—"}
            </div>
            <div>
              <strong>Data inserimento:</strong>{" "}
              {new Date(item.createdAt || 0).toLocaleDateString()}
            </div>
          </div>

          {/* Pulsanti */}
          <div className="itemdetail-actions">
            {!mine && (
              <button
                className="btn-primary"
                onClick={() => navigate(`/bazar/${ownerEmail}`)}
                title="Vai al bazar del proprietario"
              >
                🛍️ Vai al bazar
              </button>
            )}

            <button className="btn-secondary" onClick={() => navigate(-1)}>
              Torna indietro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
