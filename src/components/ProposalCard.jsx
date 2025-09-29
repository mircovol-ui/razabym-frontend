// src/components/ProposalCard.jsx
import { useMemo } from "react";
import { pickImage, fallbackImageByStatus, prettyStatus } from "../lib/format";

/* =========================================================
   Utility: badge di stato
========================================================= */
function statusBadgeStyle(st) {
  const s = String(st || "pending").toLowerCase();
  if (s.includes("accett")) return { bg: "#DCFCE7", fg: "#166534", bd: "#86EFAC", label: "ACCEPTED" };
  if (s.includes("rifiut") || s.includes("reject")) return { bg: "#FEE2E2", fg: "#991B1B", bd: "#FCA5A5", label: "REJECTED" };
  if (s.includes("archiv")) return { bg: "#E5E7EB", fg: "#374151", bd: "#D1D5DB", label: "ARCHIVED" };
  return { bg: "#F3F4F6", fg: "#111827", bd: "#E5E7EB", label: prettyStatus(st) };
}

/* =========================================================
   Componente principale
========================================================= */
export default function ProposalCard({ proposal, currentUser, onOpen }) {
  const { from, to, message, status, itemsRequested = [], itemsOffered = [] } = proposal;

  const badge = statusBadgeStyle(status);

  const isMine = useMemo(() => {
    return String(from).toLowerCase() === String(currentUser).toLowerCase();
  }, [from, currentUser]);

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        background: "#fff",
        boxShadow: "0 2px 4px rgba(0,0,0,.05)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>
          {from} → {to}
        </div>
        <span
          style={{
            padding: "2px 8px",
            borderRadius: 8,
            border: `1px solid ${badge.bd}`,
            background: badge.bg,
            color: badge.fg,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {badge.label}
        </span>
      </div>

      <div style={{ fontSize: 13, marginBottom: 8, color: "#374151" }}>
        <b>{isMine ? from : to}:</b> {message || "(nessun messaggio)"}
      </div>

      {/* Miniature */}
      <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
        {itemsRequested.length > 0 && (
          <div style={{ flex: "1 1 0" }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>🟣 Chiedo</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {itemsRequested.map((it, idx) => {
                const img = pickImage(it) || fallbackImageByStatus(it?.status);
                return (
                  <img
                    key={idx}
                    src={img}
                    alt={it?.title || "oggetto richiesto"}
                    style={{
                      width: 40,
                      height: 40,
                      objectFit: "cover",
                      borderRadius: 6,
                      border: "1px solid #e5e7eb",
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {itemsOffered.length > 0 && (
          <div style={{ flex: "1 1 0" }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>🟢 Offro</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {itemsOffered.map((it, idx) => {
                const img = pickImage(it) || fallbackImageByStatus(it?.status);
                return (
                  <img
                    key={idx}
                    src={img}
                    alt={it?.title || "oggetto offerto"}
                    style={{
                      width: 40,
                      height: 40,
                      objectFit: "cover",
                      borderRadius: 6,
                      border: "1px solid #e5e7eb",
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          onClick={onOpen}
          style={{
            background: "#3B82F6",
            color: "#fff",
            padding: "6px 12px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 700,
            border: "none",
            cursor: "pointer",
          }}
        >
          Apri dettaglio
        </button>
      </div>
    </div>
  );
}
