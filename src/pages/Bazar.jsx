// src/pages/Bazar.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import BazarToolbar from "../components/BazarToolbar.jsx";
import { pickImage, fallbackImageByStatus, prettyStatus } from "../lib/format";
import SmartImage from "../components/SmartImage.jsx";
import AddRequestForm from "../components/AddRequestForm.jsx";
import { authFetch } from "../lib/authFetch";
import { auth } from "../lib/firebase";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

/* =========================
   Helpers
========================= */
function normUser(u) {
  return String(u || "").trim().toLowerCase();
}
function badgeForStatus(st) {
  const s = String(st || "").toLowerCase();
  if (s.includes("ripar"))
    return { bg: "#F3E8FF", fg: "#6D28D9", text: "da riparare" };
  if (s.includes("don") || s.includes("grat"))
    return { bg: "#DCFCE7", fg: "#16A34A", text: "dono" };
  if (s.includes("bar"))
    return { bg: "#FEF3C7", fg: "#F59E0B", text: "baratto" };
  return { bg: "#F3F4F6", fg: "#111827", text: prettyStatus(st) || "—" };
}

/* =========================
   ItemCard
========================= */
function ItemCard({ it, me, isBusy, onInterest }) {
  const owner = normUser(
    it?.ownerEmail || it?.owner || it?.user || it?.createdBy
  );
  const mine = owner === normUser(me);
  const img = pickImage(it);
  const bdg = badgeForStatus(it?.status);

  return (
    <div className="rz-card">
      <div className="rz-card__media">
        <SmartImage
          src={img}
          alt={it?.title || it?.name || "oggetto"}
          fallback={fallbackImageByStatus(it?.status)}
        />
      </div>

      <div className="rz-card__body">
        <div className="rz-card__title">{it?.title || it?.name || "Oggetto"}</div>
        <div className="rz-card__meta">
          <span
            className="rz-badge"
            style={{ background: bdg.bg, color: bdg.fg }}
          >
            {bdg.text}
          </span>
          {owner && <span className="rz-owner">di: {owner}</span>}
        </div>
      </div>

      <div className="rz-card__actions">
        {!mine && (
          <button
            className="rz-btn rz-btn--interessa"
            disabled={isBusy}
            onClick={() => onInterest(it)}
          >
            💜 Interessa
          </button>
        )}
      </div>
    </div>
  );
}

/* =========================
   CSS locali
========================= */
const pageCSS = `
/* === Griglia oggetti === */
.rz-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
}
.rz-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0,0,0,.06);
  transition: transform .15s ease, box-shadow .15s ease, border .15s ease;
}
.rz-card:hover {
  transform: translateY(-4px) scale(1.02);
  border: 1px solid #a855f7;
  box-shadow: 0 6px 18px rgba(168,85,247,.25);
}
.rz-card__media {
  aspect-ratio: 4/3;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rz-card__body { padding: 10px 12px; }
.rz-card__title { font-weight: 600; font-size: 15px; }
.rz-card__meta { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
.rz-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 12px;
}
.rz-owner { font-size: 12px; color: #6b7280; }
.rz-card__actions { padding: 8px 12px 12px; }
.rz-btn {
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #6d28d9;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: background .15s ease;
}
.rz-btn:hover { background: #5b21b6; }
.rz-btn[disabled] { opacity:.6; cursor:not-allowed; }

/* === Barra ricerca Razabym === */
.rz-searchbar-wrap {
  background: linear-gradient(90deg,#6d28d9,#f59e0b,#ec4899);
  padding: 10px;
  border-radius: 14px;
  margin: 12px 0;
  box-shadow: 0 2px 6px rgba(0,0,0,.08);
}
.rz-searchbar-inner {
  background:#fff;
  border-radius:12px;
  padding:12px;
}

/* === Mini Bacheca === */
.mini-bacheca-bar {
  margin: 8px 0 16px;
  padding: 8px 12px;
  border-radius: 10px;
  background: linear-gradient(90deg,#6d28d9,#f59e0b,#ec4899);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 1px 4px rgba(0,0,0,.08);
}
.mini-bacheca-bar .title { font-weight: 800; }
.mini-bacheca-bar .desc { font-weight: 500; color: #f3f4f6; }
.mini-bacheca-bar .owner { font-size: 12px; color: #e5e7eb; margin-left: 6px; }
.mini-bacheca-bar.empty { background: #f3f4f6; color: #6b7280 }
`;

/* =========================
   Componente principale
========================= */
export default function Bazar() {
  const navigate = useNavigate();
  const [user, setUser] = useState("utente1");

  useEffect(() => {
    function syncUser() {
      const fbUser = auth.currentUser;
      if (fbUser?.email) {
        setUser(fbUser.email.toLowerCase());
        localStorage.setItem("rz_user_email", fbUser.email.toLowerCase());
      } else {
        const stored =
          localStorage.getItem("rz_user_email") ||
          localStorage.getItem("rz_current_user") ||
          localStorage.getItem("user") ||
          "utente1";
        setUser(stored.toLowerCase());
      }
    }
    syncUser();
    const unsub = auth.onAuthStateChanged(() => syncUser());
    window.addEventListener("storage", syncUser);
    return () => {
      unsub();
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const [items, setItems] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [requests, setRequests] = useState([]);
  const [filters, setFilters] = useState({ q: "", owner: "all", status: "all", sort: "recent" });

  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/requests`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const js = await r.json();
        if (!abort) setRequests(Array.isArray(js) ? js.slice(0, 1) : []);
      } catch { if (!abort) setRequests([]); }
    })();
    return () => { abort = true; };
  }, []);

  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/items`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const js = await r.json();
        if (!abort) setItems(Array.isArray(js) ? js : js?.items || []);
      } catch { if (!abort) setItems([]); }
    })();
    return () => { abort = true; };
  }, []);

  const handleInterest = useCallback(async (it) => {
    const itemId = String(it?._id || it?.id || "");
    const me = (auth.currentUser?.email || user || "").toLowerCase();
    const owner = String(it?.ownerEmail || it?.owner || it?.user || it?.createdBy || "").toLowerCase();
    if (!itemId || !me || !owner || owner === me) return;

    setBusyId(itemId);
    try {
      const body = { itemId, to: owner, message: "Mi interessa questo oggetto" };
      const js = await authFetch(`${API_BASE}/api/conversations`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (js?.conversation && js.conversation._id) {
        const cid = js.conversation._id;
        navigate(`/scambio/${cid}`, { state: { conversation: js.conversation } });
      } else {
        alert("Interesse registrato, ma conversazione non creata.");
      }
    } catch (e) {
      console.error("❌ Errore interesse:", e);
      alert("Errore durante l'invio dell'interesse.");
    } finally {
      setBusyId(null);
    }
  }, [user, navigate]);

  const filtered = useMemo(() => {
    const { q, owner, status, sort } = filters;
    const qq = String(q || "").trim().toLowerCase();
    const normStatus = (s) => {
      const t = String(s || "").toLowerCase();
      if (t.includes("ripar")) return "riparare";
      if (t.includes("don") || t.includes("gratis")) return "dono";
      if (t.includes("bar")) return "baratto";
      return t;
    };

    let arr = items.filter((it) => {
      const title = String(it?.title || it?.name || "").toLowerCase();
      const desc = String(it?.description || "").toLowerCase();
      const ownerIt = normUser(it?.ownerEmail || it?.owner || it?.user || it?.createdBy);
      const st = normStatus(it?.status);
      if (qq && !(title.includes(qq) || desc.includes(qq))) return false;
      if (owner === "mine" && ownerIt !== normUser(user)) return false;
      if (owner !== "all" && owner !== "mine" && ownerIt !== owner) return false;
      if (status !== "all" && st !== status) return false;
      return true;
    });

    if (sort === "recent") {
      arr.sort((a, b) => {
        const da = new Date(a?.updatedAt || a?.createdAt || 0).getTime();
        const db = new Date(b?.updatedAt || b?.createdAt || 0).getTime();
        return db - da;
      });
    } else if (sort === "title") {
      arr.sort((a, b) =>
        String(a?.title || a?.name || "").localeCompare(String(b?.title || b?.name || ""))
      );
    }
    return arr;
  }, [items, filters, user]);

  const grid = useMemo(() =>
    (filtered || []).map((it) => {
      const id = String(it?._id || it?.id || "");
      return <ItemCard key={id} it={it} me={user} isBusy={busyId === id} onInterest={handleInterest} />;
    }), [filtered, user, busyId, handleInterest]);

  return (
    <div className="rz-page">
      <style>{pageCSS}</style>

      <div className="rz-toolbar">
        <strong style={{ fontSize: 20 }}>Il baratto della tua città</strong>
        <div className="rz-toolbar__meta">
          <span>(utente: <b>{user}</b>)</span>
          <span>•</span>
          <span>{filtered.length} risultati</span>
        </div>

        <div className="section-title">Ricerca nel bazar</div>
        <div className="rz-searchbar-wrap">
          <div className="rz-searchbar-inner">
            <BazarToolbar
              value={filters}
              onChange={setFilters}
              owners={[
                "mine",
                ...Array.from(
                  new Set(items.map((it) => normUser(it?.ownerEmail || it?.owner || it?.user || it?.createdBy)))
                ).sort(),
              ]}
            />
          </div>
        </div>
      </div>

      <div className="section-title">Annuncio CERCO (più recente)</div>
      {requests && requests.length > 0 ? (
        <div className="mini-bacheca-bar" title="Apri il dettaglio del CERCO">
          🔎 <span className="title">{requests[0].title}</span>
          <span className="desc"> — {requests[0].description}</span>
          <span className="owner"> (di: {requests[0].owner})</span>
        </div>
      ) : (
        <div className="mini-bacheca-bar empty">Nessuna richiesta presente</div>
      )}

      <div className="section-title">Pubblica un nuovo “CERCO”</div>
      <div className="cerco-composer">
        <AddRequestForm onAdded={(req) => setRequests([req, ...requests])} />
        <div className="cerco-hint">
          Suggerimento: descrivi oggetto, condizioni e zona preferita per lo scambio.
        </div>
      </div>

      {filtered?.length ? (
        <div className="rz-grid">{grid}</div>
      ) : (
        <div style={{ padding: 12, color: "#6b7280" }}>Nessun oggetto.</div>
      )}
    </div>
  );
}
