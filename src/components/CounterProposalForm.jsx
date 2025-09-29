// src/components/CounterProposalForm.jsx
import { useEffect, useState } from "react";
import { API_BASE } from "../lib/config";
import "../styles/inbox.css"; // riutilizziamo lo stesso stile

export default function CounterProposalForm({ proposal, user, onSubmit }) {
  const [myItems, setMyItems] = useState([]);
  const [theirItems, setTheirItems] = useState([]);
  const [selectedOffered, setSelectedOffered] = useState([]);
  const [selectedRequested, setSelectedRequested] = useState([]);
  const [message, setMessage] = useState("");

  /* ======================
     Carica i due bazar
  ====================== */
  useEffect(() => {
    if (!proposal) return;

    async function loadItems() {
      try {
        const me = user;
        const other = proposal.from === user ? proposal.to : proposal.from;

        const [myRes, theirRes] = await Promise.all([
          fetch(`${API_BASE}/api/items?owner=${encodeURIComponent(me)}`),
          fetch(`${API_BASE}/api/items?owner=${encodeURIComponent(other)}`),
        ]);

        const myData = myRes.ok ? await myRes.json() : [];
        const theirData = theirRes.ok ? await theirRes.json() : [];

        setMyItems(myData);
        setTheirItems(theirData);
      } catch (e) {
        console.error("❌ Errore caricamento bazar:", e);
      }
    }

    loadItems();
  }, [proposal, user]);

  /* ======================
     Gestione selezioni
  ====================== */
  function toggleSelection(id, type) {
    if (type === "offered") {
      setSelectedOffered((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    } else {
      setSelectedRequested((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    }
  }

  /* ======================
     Submit controproposta
  ====================== */
  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      by: user,
      itemsOffered: selectedOffered,
      itemsRequested: selectedRequested,
      message,
    });
  }

  /* ======================
     UI
  ====================== */
  return (
    <form className="counter-form" onSubmit={handleSubmit}>
      <h3>Modifica / Controproposta</h3>
      <textarea
        placeholder="Messaggio controproposta"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <div className="scambio-columns">
        {/* Colonna Offro */}
        <div className="scambio-col">
          <h4>Offro (il mio bazar)</h4>
          {myItems.length === 0 ? (
            <p style={{ fontSize: 12, color: "#888" }}>
              Nessun oggetto disponibile
            </p>
          ) : (
            myItems.map((it) => (
              <label key={it._id} className="item-select">
                <input
                  type="checkbox"
                  checked={selectedOffered.includes(it._id)}
                  onChange={() => toggleSelection(it._id, "offered")}
                />
                <img
                  src={it.imageUrl || it.image || "https://via.placeholder.com/64"}
                  alt={it.title || "oggetto"}
                  className="mini-thumb"
                />
                <span>
                  {it.title || "(senza titolo)"}{" "}
                  <em style={{ fontSize: 11, color: "#666" }}>
                    ({it.status})
                  </em>
                </span>
              </label>
            ))
          )}
        </div>

        {/* Colonna Chiedo */}
        <div className="scambio-col">
          <h4>Chiedo (bazar dell’altro)</h4>
          {theirItems.length === 0 ? (
            <p style={{ fontSize: 12, color: "#888" }}>
              Nessun oggetto disponibile
            </p>
          ) : (
            theirItems.map((it) => (
              <label key={it._id} className="item-select">
                <input
                  type="checkbox"
                  checked={selectedRequested.includes(it._id)}
                  onChange={() => toggleSelection(it._id, "requested")}
                />
                <img
                  src={it.imageUrl || it.image || "https://via.placeholder.com/64"}
                  alt={it.title || "oggetto"}
                  className="mini-thumb"
                />
                <span>
                  {it.title || "(senza titolo)"}{" "}
                  <em style={{ fontSize: 11, color: "#666" }}>
                    ({it.status})
                  </em>
                </span>
              </label>
            ))
          )}
        </div>
      </div>

      <button type="submit" className="btn btn-chat">
        Invia controproposta
      </button>
    </form>
  );
}
