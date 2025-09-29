import { useEffect, useMemo, useState } from "react";

export default function Admin() {
  const [token, setToken] = useState(localStorage.getItem("adminToken") || "");
  const [items, setItems] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("proposals"); // "proposals" | "items"
  const baseUrl = useMemo(() => "http://localhost:3001", []);

  const headers = useMemo(
    () => (token ? { "x-admin-token": token, "Content-Type": "application/json" } : { "Content-Type": "application/json" }),
    [token]
  );

  const saveToken = () => {
    localStorage.setItem("adminToken", token.trim());
    alert("Token salvato");
  };

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/health`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Errore health");
      alert(`OK: Mongo=${data.mongo}, DB=${data.db}`);
    } catch (e) {
      alert(`Errore health: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/items`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Errore items");
      setItems(data);
    } catch (e) {
      alert(`Errore items: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadProposals = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/proposals`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Errore proposals");
      setProposals(data);
    } catch (e) {
      alert(`Errore proposals: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    if (!confirm("Eliminare questo item?")) return;
    try {
      const res = await fetch(`${baseUrl}/api/admin/items/${id}`, {
        method: "DELETE",
        headers,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Errore delete");
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e) {
      alert(`Errore eliminazione: ${e.message}`);
    }
  };

  const changeProposalStatus = async (id, status) => {
    try {
      const res = await fetch(`${baseUrl}/api/admin/proposals/${id}/status`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          status,
          message: `Set by admin → ${status}`,
          senderId: "admin",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Errore update status");
      setProposals((prev) => prev.map((p) => (p._id === id ? data : p)));
    } catch (e) {
      alert(`Errore cambio stato: ${e.message}`);
    }
  };

  useEffect(() => {
    // carica automaticamente dati della tab attiva se c'è un token
    if (!token) return;
    if (tab === "proposals") loadProposals();
    if (tab === "items") loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, token]);

  const StatusBtn = ({ id, to }) => (
    <button
      onClick={() => changeProposalStatus(id, to)}
      className="px-2 py-1 text-sm border rounded hover:bg-gray-100"
      title={`Imposta ${to}`}
    >
      {to}
    </button>
  );

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Razabym — Admin</h1>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <input
          placeholder="x-admin-token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          style={{ padding: 8, border: "1px solid #ccc", borderRadius: 8, width: 260 }}
        />
        <button onClick={saveToken} className="px-3 py-2 border rounded">Salva token</button>
        <button onClick={fetchHealth} className="px-3 py-2 border rounded">Health</button>
        <span style={{ marginLeft: "auto", opacity: 0.7 }}>{loading ? "Caricamento..." : ""}</span>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button
          onClick={() => setTab("proposals")}
          className="px-3 py-2 border rounded"
          style={{ background: tab === "proposals" ? "#eee" : "transparent" }}
        >
          Proposals
        </button>
        <button
          onClick={() => setTab("items")}
          className="px-3 py-2 border rounded"
          style={{ background: tab === "items" ? "#eee" : "transparent" }}
        >
          Items
        </button>
      </div>

      {tab === "proposals" && (
        <div style={{ display: "grid", gap: 8 }}>
          <div>
            <button onClick={loadProposals} className="px-3 py-2 border rounded">Ricarica</button>
          </div>
          <table width="100%" cellPadding="6" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left" }}>
                <th>ID</th>
                <th>Status</th>
                <th>Requested</th>
                <th>Offered</th>
                <th>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((p) => (
                <tr key={p._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={{ fontFamily: "monospace" }}>{p._id}</td>
                  <td>{p.status}</td>
                  <td>{(p.requestedItems || []).length}</td>
                  <td>{(p.offeredItems || []).length}</td>
                  <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {["pending","countered","accepted","rejected","cancelled","delivered"].map((s) => (
                      <StatusBtn key={s} id={p._id} to={s} />
                    ))}
                  </td>
                </tr>
              ))}
              {proposals.length === 0 && (
                <tr><td colSpan="5" style={{ padding: 12, opacity: 0.7 }}>Nessuna proposta</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "items" && (
        <div style={{ display: "grid", gap: 8 }}>
          <div>
            <button onClick={loadItems} className="px-3 py-2 border rounded">Ricarica</button>
          </div>
          <table width="100%" cellPadding="6" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left" }}>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th colSpan="2">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={{ fontFamily: "monospace" }}>{it._id}</td>
                  <td>{it.title}</td>
                  <td>{it.status}</td>
                  <td>
                    <button onClick={() => deleteItem(it._id)} className="px-2 py-1 border rounded hover:bg-gray-100">Elimina</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan="5" style={{ padding: 12, opacity: 0.7 }}>Nessun item</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
