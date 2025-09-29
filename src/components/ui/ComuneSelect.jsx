// src/components/map/ui/ComuneSelect.jsx
import { useEffect, useMemo, useState } from "react";
import { COMUNI_VDA } from "../../../data/comuni-vda";

export default function ComuneSelect({ onPick }) {
  const [q, setQ] = useState("");

  // Filtra mentre scrivi
  const options = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return COMUNI_VDA;
    return COMUNI_VDA.filter(c => c.name.toLowerCase().includes(qq));
  }, [q]);

  // Ripristina l'ultima scelta salvata (se esiste)
  useEffect(() => {
    const saved = localStorage.getItem("rz_map_comune");
    if (!saved) return;
    const c = COMUNI_VDA.find(x => x.name === saved);
    if (c && onPick) onPick(c);
    setQ(saved);
  }, [onPick]);

  function go() {
    const name = q.trim().toLowerCase();
    if (!name) return;
    const c =
      COMUNI_VDA.find(x => x.name.toLowerCase() === name) ||
      COMUNI_VDA.find(x => x.name.toLowerCase().startsWith(name));
    if (!c) return;
    localStorage.setItem("rz_map_comune", c.name);
    onPick && onPick(c);
  }

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input
        list="comuni-vda"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder="Scegli comune…"
        style={{
          height: 32,
          padding: "6px 10px",
          borderRadius: 8,
          border: "1px solid #e5e7eb",
          minWidth: 220,
        }}
        aria-label="Comune"
      />
      <datalist id="comuni-vda">
        {options.map(c => (
          <option key={c.name} value={c.name} />
        ))}
      </datalist>
      <button className="rz-btn rz-btn--secondary" onClick={go}>Vai</button>
    </div>
  );
}
