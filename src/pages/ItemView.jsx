import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ItemView.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function ItemView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/items/${id}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!abort) setItem(data);
      } catch (err) {
        console.error("Errore fetch oggetto:", err);
      } finally {
        if (!abort) setLoading(false);
      }
    })();
    return () => (abort = true);
  }, [id]);

  if (loading) return <div className="itemview">Caricamento…</div>;
  if (!item) return <div className="itemview">Oggetto non trovato.</div>;

  return (
    <div className="itemview">
      <button className="back" onClick={() => navigate(-1)}>← Torna indietro</button>

      <div className="card">
        <div className="image-box">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title} />
          ) : (
            <div className="placeholder">Nessuna immagine</div>
          )}
        </div>

        <div className="details">
          <h1>{item.title}</h1>
          <p className="desc">{item.description || "Nessuna descrizione"}</p>
          <p className="owner">👤 di {item.ownerEmail || "—"}</p>
          <p className="status">📦 Stato: <strong>{item.status}</strong></p>

          <button
            className="interest"
            onClick={() => alert("💜 Mi interessa → aprirà chat/scambio")}
          >
            💜 Mi interessa
          </button>
        </div>
      </div>
    </div>
  );
}
