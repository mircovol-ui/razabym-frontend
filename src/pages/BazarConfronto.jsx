// src/pages/BazarConfronto.jsx
import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import ItemCard from "../components/ItemCard.jsx";
import { API_BASE } from "../lib/config.js";

/* ----------- helpers per utente corrente ----------- */
function readCurrentUser() {
  const keys = ["rz_user_id", "user", "userId", "username", "currentUser"];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v && String(v).trim()) return String(v).trim();
  }
  return "utente1";
}
function normUser(u) {
  return String(u || "").trim().toLowerCase();
}

export default function BazarConfronto() {
  const { other } = useParams();
  const me = useMemo(() => normUser(readCurrentUser()), []);
  const otherUser = normUser(other);

  const [mine, setMine] = useState([]);
  const [theirs, setTheirs] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ----------- carica oggetti da backend ----------- */
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/items`);
        if (!res.ok) throw new Error("Errore caricamento items");
        const all = await res.json();

        setMine(all.filter((it) => normUser(it.owner) === me));
        setTheirs(all.filter((it) => normUser(it.owner) === otherUser));
      } catch (e) {
        console.error("❌ BazarConfronto load error:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [me, otherUser]);

  if (loading) return <div className="p-4">Caricamento bazar…</div>;

  return (
    <div className="p-4 space-y-6" style={{ maxWidth: 1200, margin: "0 auto" }}>
      <h1 className="text-2xl font-bold mb-4">Confronto Bazar</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bazar mio */}
        <div>
          <h2 className="text-xl font-semibold mb-2">Il mio Bazar ({me})</h2>
          {mine.length === 0 ? (
            <div className="text-sm text-gray-500">Nessun oggetto.</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {mine.map((it) => (
                <ItemCard
                  key={it._id}
                  item={it}
                  statusStyle={{ bg: "#F3F4F6", fg: "#111827", bd: "#E5E7EB", label: it.status }}
                  ownerLabel={it.owner}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bazar altro utente */}
        <div>
          <h2 className="text-xl font-semibold mb-2">Bazar di {otherUser}</h2>
          {theirs.length === 0 ? (
            <div className="text-sm text-gray-500">Nessun oggetto.</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {theirs.map((it) => (
                <ItemCard
                  key={it._id}
                  item={it}
                  statusStyle={{ bg: "#F3F4F6", fg: "#111827", bd: "#E5E7EB", label: it.status }}
                  ownerLabel={it.owner}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
