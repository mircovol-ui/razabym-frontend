// src/components/AddRequestForm.jsx
import React, { useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function AddRequestForm({ onAdded }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    setBusy(true);
    try {
      const body = {
        title: title.trim(),
        description: description.trim(),
        owner: localStorage.getItem("rz_current_user") || "utente1",
      };

      const r = await fetch(`${API_BASE}/api/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const saved = await r.json();

      onAdded && onAdded(saved);

      // reset campi
      setTitle("");
      setDescription("");
    } catch (err) {
      console.error("❌ AddRequestForm error:", err);
      alert("Errore salvataggio richiesta");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="add-request-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Titolo (es. Cerco bici...)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={busy}
      />
      <input
        type="text"
        placeholder="Descrizione (opzionale)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={busy}
      />
      <button type="submit" disabled={busy || !title.trim()}>
        ➕
      </button>
    </form>
  );
}
