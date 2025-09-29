// src/components/BazarToolbar.jsx
import React from "react";

/* =========================
   CSS inline
========================= */
const css = `
.rz-toolbar-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: 1fr 160px 160px 160px;
}
.rz-toolbar-grid select, .rz-toolbar-grid input {
  border:1px solid #e5e7eb;
  border-radius:10px;
  padding:8px 10px;
  font-size:14px;
}
@media (max-width: 920px){
  .rz-toolbar-grid {
    grid-template-columns: 1fr 1fr;
  }
}
`;

/* =========================
   Component
========================= */
export default function BazarToolbar({ value, onChange, owners = [] }) {
  const handle = (k, v) => onChange({ ...value, [k]: v });

  return (
    <div>
      <style>{css}</style>
      <div className="rz-toolbar-grid">
        {/* Ricerca libera */}
        <input
          type="text"
          placeholder="Cerca titolo o descrizione"
          value={value.q}
          onChange={(e) => handle("q", e.target.value)}
        />

        {/* Proprietario */}
        <select
          value={value.owner}
          onChange={(e) => handle("owner", e.target.value)}
        >
          <option value="all">Tutti</option>
          <option value="mine">Solo i miei</option>
          {owners.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>

        {/* Stato */}
        <select
          value={value.status}
          onChange={(e) => handle("status", e.target.value)}
        >
          <option value="all">Tutti gli stati</option>
          <option value="baratto">Baratto</option>
          <option value="dono">Dono</option>
          <option value="riparare">Da riparare</option>
        </select>

        {/* Ordinamento */}
        <select
          value={value.sort}
          onChange={(e) => handle("sort", e.target.value)}
        >
          <option value="recent">Più recenti</option>
          <option value="title">Titolo A-Z</option>
        </select>
      </div>
    </div>
  );
}
