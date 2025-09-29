import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/bazar.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function Bazar() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tutti");
  const [sort, setSort] = useState("recenti");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let stop = false;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const r = await fetch(`${API_BASE}/api/items`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        if (!stop) setItems(j || []);
      } catch (e) {
        if (!stop) setError(String(e.message || e));
      } finally {
        if (!stop) setLoading(false);
      }
    })();
    return () => {
      stop = true;
    };
  }, []);

  // --- filtri e ricerca ---
  const filteredItems = items
    .filter((it) =>
      !search
        ? true
        : (it.title || "").toLowerCase().includes(search.toLowerCase()) ||
          (it.description || "").toLowerCase().includes(search.toLowerCase())
    )
    .filter((it) =>
      statusFilter === "Tutti"
        ? true
        : (it.status || "").toLowerCase() === statusFilter.toLowerCase()
    )
    .sort((a, b) => {
      if (sort === "recenti") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      if (sort === "vecchi") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      return 0;
    });

  return (
    <div className="bazar-wrapper">
      {/* intestazione */}
      <div className="bazar-header">
        <h1 className="bazar-title">Il baratto della tua città</h1>
        <p className="bazar-subtitle">
          {loading
            ? "Caricamento oggetti..."
            : items.length > 0
            ? `${items.length} oggetti disponibili`
            : "Nessun oggetto nel bazar."}
        </p>
      </div>

      {/* filtri */}
      <div className="bazar-filters">
        <input
          type="text"
          placeholder="Cerca titolo o descrizione"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bazar-search"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bazar-select"
        >
          <option>Tutti</option>
          <option>Baratto</option>
          <option>Dono</option>
          <option>Da riparare</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bazar-select"
        >
          <option value="recenti">Più recenti</option>
          <option value="vecchi">Più vecchi</option>
        </select>
      </div>

      {error && <div className="bazar-error">Errore: {error}</div>}

      {/* griglia oggetti */}
      <div className="bazar-grid">
        {filteredItems.map((it) => (
          <div
            key={it._id}
            className="bazar-card"
            onClick={() => navigate(`/item/${it._id}`)}
          >
            <div className="bazar-imagebox">
              {it.imageUrl ? (
                <img src={it.imageUrl} alt={it.title} className="bazar-image" />
              ) : (
                <div className="bazar-image empty">Nessuna immagine</div>
              )}
            </div>
            <div className="bazar-content">
              <h2 className="bazar-item-title">{it.title}</h2>
              <p className="bazar-item-desc">{it.description || "—"}</p>
              <div className="bazar-meta">
                <span
                  className={`status-pill ${
                    (it.status || "").toLowerCase() === "baratto"
                      ? "violet"
                      : (it.status || "").toLowerCase() === "dono"
                      ? "green"
                      : "orange"
                  }`}
                >
                  {it.status || "—"}
                </span>
                <span className="bazar-owner">{it.ownerEmail || "—"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
