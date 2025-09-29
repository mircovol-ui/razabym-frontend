// src/pages/MyBazar.jsx
import { useEffect, useState } from "react";
import SmartImage from "../components/SmartImage.jsx";
import { pickImage, fallbackImageByStatus } from "../lib/format.js";
import { API_BASE } from "../lib/config.js";
import { auth } from "../lib/firebase.js";

/* ---------------- Stile locale ---------------- */
const pageCSS = `
.mybazar-wrap{margin-bottom:20px}
.mybazar-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px}
.mybazar-list{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.mybazar-card{border:1px solid #e5e7eb;border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.05);padding:12px;display:grid;gap:10px}
.mybazar-thumb{width:100%;height:180px;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fafafa}
.mybazar-thumb img{max-width:100%;max-height:100%;object-fit:contain}
.mybazar-title{font-weight:900;font-size:16px}
.mybazar-status{font-size:13px;font-weight:700;padding:4px 8px;border-radius:6px;display:inline-block}
.mybazar-status.baratto{background:#dbeafe;color:#1d4ed8}
.mybazar-status.dono{background:#dcfce7;color:#166534}
.mybazar-status.riparare{background:#fef9c3;color:#b45309}
.empty{padding:20px;color:#6b7280;border:1px dashed #e5e7eb;border-radius:12px;background:#fff;text-align:center}
`;

/* ---------------- Card singolo oggetto ---------------- */
function MyBazarCard({ item }) {
  const img = pickImage(item) || fallbackImageByStatus(item.status);
  return (
    <div className="mybazar-card">
      <div className="mybazar-thumb">
        <SmartImage src={img} fallback={fallbackImageByStatus(item.status)} alt={item.title} />
      </div>
      <div className="mybazar-title">{item.title}</div>
      <div className="mybazar-status-wrapper">
        <span
          className={`mybazar-status ${
            item.status === "Baratto"
              ? "baratto"
              : item.status === "Dono"
              ? "dono"
              : "riparare"
          }`}
        >
          {item.status}
        </span>
      </div>
    </div>
  );
}

/* ---------------- Pagina principale ---------------- */
export default function MyBazar() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setErr("Nessun utente loggato.");
      setLoading(false);
      return;
    }
    const uid = user.uid;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/items/mine?uid=${uid}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const js = await res.json();
        setItems(js || []);
      } catch (e) {
        console.error("❌ Errore caricamento MyBazar:", e);
        setErr("Errore nel caricamento del bazar personale.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="rz-page">
      <style>{pageCSS}</style>
      <div className="container mybazar-wrap">
        <div className="mybazar-head">
          <h1 style={{ margin: 0 }}>Il mio Bazar</h1>
        </div>

        {loading && <div className="empty">Caricamento…</div>}
        {err && <div className="empty" style={{ color: "red" }}>{err}</div>}
        {!loading && !err && (
          items.length ? (
            <div className="mybazar-list">
              {items.map((it) => (
                <MyBazarCard key={it._id} item={it} />
              ))}
            </div>
          ) : (
            <div className="empty">Non hai ancora inserito oggetti nel tuo bazar.</div>
          )
        )}
      </div>
    </div>
  );
}
