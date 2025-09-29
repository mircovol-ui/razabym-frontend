export default function Banner({ kind = "info", children, onClose }) {
  const bg =
    kind === "error" ? "#FEE2E2" :
    kind === "success" ? "#DCFCE7" :
    "#E0E7FF";
  const border =
    kind === "error" ? "#EF4444" :
    kind === "success" ? "#22C55E" :
    "#6366F1";
  const color =
    kind === "error" ? "#991B1B" :
    kind === "success" ? "#14532D" :
    "#1E1B4B";
  return (
    <div style={{
      background: bg, border: `1px solid ${border}`, color,
      padding: "10px 12px", borderRadius: 10, marginBottom: 14,
      display: "flex", justifyContent: "space-between", alignItems: "center"
    }}>
      <div style={{ fontWeight: 600 }}>{children}</div>
      {onClose && (
        <button onClick={onClose} style={{
          marginLeft: 10, border: "none", background: "transparent",
          fontWeight: 700, cursor: "pointer"
        }}>×</button>
      )}
    </div>
  );
}
