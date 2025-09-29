// src/pages/RequestView.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function RequestView() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/requests/${id}`);
        if (!r.ok) throw new Error("Errore caricamento richiesta");
        const js = await r.json();
        setRequest(js);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <div style={{ padding: 20 }}>Caricamento...</div>;
  if (!request) return <div style={{ padding: 20 }}>Richiesta non trovata</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>{request.title}</h2>
      <p>{request.description}</p>
      <p>
        <b>Utente:</b> {request.owner}
      </p>
      {request.tags?.length > 0 && (
        <p>
          <b>Tags:</b> {request.tags.join(", ")}
        </p>
      )}
      <Link to="/bazar" style={{ color: "#6d28d9" }}>
        ← Torna al Bazar
      </Link>
    </div>
  );
}
