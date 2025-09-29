// src/components/ItemCard.jsx
import { useState } from "react";
import SmartImage from "./SmartImage.jsx";
import { pickImage, fallbackImageByStatus, prettyStatus } from "../lib/format";

/* =========================================================
   CSS dedicato alle card degli oggetti
========================================================= */
const cardCSS = `
  .rz-card{
    border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;background:#fff;
    box-shadow:0 4px 16px rgba(0,0,0,.08);transition:transform .15s
  }
  .rz-card:hover{transform:translateY(-2px)}
  .bz-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .rz-chip{
    font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid #e5e7eb;
    background:#F9FAFB;font-weight:800
  }
  .btn-ghost,.btn-brand{
    font-weight:800;border:1px solid #e5e7eb;background:#fff;color:#111827;
    border-radius:12px;padding:10px 14px;line-height:1;cursor:pointer
  }
  .btn-ghost.btn-xs,.btn-brand.btn-xs{padding:6px 10px;font-size:12px}
  .btn-brand{
    background:#6D28D9;color:#fff;border-color:#6D28D9;
    transition:filter .2s, transform .05s
  }
  .btn-brand:hover{filter:brightness(1.05)}
  .btn-brand:active{transform:translateY(1px)}
  .btn-brand:disabled{opacity:.5}
  .btn-ghost{background:#fff}
`;

/* =========================================================
   Helper per status badge
========================================================= */
function statusBadgeStyle(st){
  const s=String(st||"pending").toLowerCase();
  if(s.includes("accett")) return {bg:"#DCFCE7",fg:"#166534",bd:"#86EFAC",label:"accepted"};
  if(s.includes("rifiut")||s.includes("reject")) return {bg:"#FEE2E2",fg:"#991B1B",bd:"#FCA5A5",label:"rejected"};
  if(s.includes("don")) return {bg:"#BBF7D0",fg:"#166534",bd:"#4ADE80",label:"dono"};
  if(s.includes("barat")) return {bg:"#DBEAFE",fg:"#1E40AF",bd:"#60A5FA",label:"baratto"};
  if(s.includes("ripar")) return {bg:"#FEF3C7",fg:"#92400E",bd:"#FBBF24",label:"da riparare"};
  return {bg:"#F3F4F6",fg:"#111827",bd:"#E5E7EB",label:prettyStatus(st)};
}

/* =========================================================
   Componente ItemCard
========================================================= */
export default function ItemCard({
  item, macros, statusStyle, ownerLabel,
  interested, onToggleInterest,
  onOffer, onRequest,
  offerSelected, requestSelected,
  own, dim,
  matches
}) {
  const [loading,setLoading] = useState(false);
  const title = item.title || "Oggetto";
  const img = pickImage(item);
  const fallback = fallbackImageByStatus(item.status);
  const itemId = String(item?._id || item?.id || "").trim();
  if (!itemId) return null;

  const matchInfo = matches?.[itemId] || null;

  return (
    <div className={`rz-card ${dim ? "dimmed" : "undim"}`}>
      <style>{cardCSS}</style>

      {/* ================== IMMAGINE ================== */}
      <div style={{ position: "relative", background: "#F3F4F6", paddingTop: "56%" }}>
        <SmartImage
          src={img}
          fallback={fallback}
          objectFit="cover"
          className="bz-img"
          alt={title}
        />
        <span
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            fontSize: 12,
            padding: "4px 10px",
            borderRadius: 999,
            border: `1px solid ${statusStyle.bd}`,
            background: statusStyle.bg,
            color: statusStyle.fg,
            fontWeight: 800,
          }}
        >
          {statusStyle.label}
        </span>

        {interested && (
          <span
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              fontSize: 12,
              padding: "4px 10px",
              borderRadius: 999,
              border: "1px solid #FCA5A5",
              background: "#FEE2E2",
              color: "#991B1B",
              fontWeight: 900,
            }}
          >
            ❤️ Interessato
          </span>
        )}
      </div>

      {/* ================== CONTENUTO ================== */}
      <div style={{ padding: 12 }}>
        <div
          style={{
            fontWeight: 900,
            marginBottom: 6,
            display: "flex",
            gap: 8,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 15 }}>{title}</span>
          <span className="rz-chip">👤 di: {ownerLabel}</span>
        </div>

        {Array.isArray(macros) && macros.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {macros.map((m, i) => (
              <span key={i} className="rz-chip">{m}</span>
            ))}
          </div>
        )}

        {matchInfo && (
          <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: "#5B21B6" }}>
            🔄 Match con {matchInfo.with}!
          </div>
        )}

        {/* ================== BOTTONI ================== */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
          <button
            className="btn-brand"
            onClick={async ()=>{
              if (loading) return;
              setLoading(true);
              try { await onToggleInterest(); }
              finally { setLoading(false); }
            }}
            style={{
              gridColumn: "span 3",
              background: interested ? "#EC407A" : "#6D28D9",
              borderColor: interested ? "#EC407A" : "#6D28D9",
            }}
            disabled={loading}
          >
            {interested ? "❤️ Interessato" : "💜 Interessa"}
          </button>

          <button
            className={`btn-brand btn-xs ${offerSelected ? "is-on" : ""}`}
            onClick={onOffer}
            disabled={!own}
          >
            {offerSelected ? "✔ In Offro" : "+ Offro"}
          </button>

          <button
            className={`btn-ghost btn-xs ${requestSelected ? "is-on" : ""}`}
            onClick={onRequest}
            disabled={own}
          >
            {requestSelected ? "✔ In Chiedo" : "+ Chiedo"}
          </button>

          <a href={`/item/${itemId}`} className="btn-ghost btn-xs" style={{ textAlign: "center" }}>
            Apri
          </a>
        </div>
      </div>
    </div>
  );
}
