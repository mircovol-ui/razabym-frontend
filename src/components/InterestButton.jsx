// src/components/InterestButton.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function InterestButton({ itemId, me = "utente1" }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleClick() {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:3001/api/trades/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetItemId: itemId, me }),
      });
      const data = await res.json();
      if (data.tradeId) {
        navigate(`/trade/${data.tradeId}`);
      } else {
        alert("Errore: impossibile creare trade");
      }
    } catch (err) {
      console.error("InterestButton error:", err);
      alert("Errore di rete");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      style={{
        background: "#6b2fb8",
        color: "white",
        border: "none",
        borderRadius: "6px",
        padding: "6px 12px",
        cursor: "pointer",
      }}
    >
      {loading ? "Attendere..." : "Mi interessa"}
    </button>
  );
}
