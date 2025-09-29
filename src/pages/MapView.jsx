import { useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, MarkerF, CircleF } from "@react-google-maps/api";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";
const AOSTA_CENTER = { lat: 45.737, lng: 7.317 };

/* ================= Helpers ================= */
function toNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

// 🔹 Versione completa e blindata
function getLatLng(it) {
  // 1. coords.lat/lng (nuovo schema)
  if (it?.coords?.lat && it?.coords?.lng) {
    return { lat: Number(it.coords.lat), lng: Number(it.coords.lng) };
  }

  // 2. geo.coordinates [lng, lat]
  if (
    it?.geo?.type === "Point" &&
    Array.isArray(it.geo.coordinates) &&
    it.geo.coordinates.length === 2
  ) {
    return { lat: Number(it.geo.coordinates[1]), lng: Number(it.geo.coordinates[0]) };
  }

  // 3. fallback ai vecchi campi
  const loc = it?.location || {};
  const lat = Number(it?.latitude ?? it?.lat ?? loc?.lat ?? loc?.latitude);
  const lng = Number(it?.longitude ?? it?.lng ?? loc?.lng ?? loc?.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };

  return null;
}

function km(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s1 =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(s1), Math.sqrt(1 - s1)));
}
function normStatus(s0) {
  const s = String(s0 || "").toLowerCase();
  if (s.includes("don") || s.includes("grat")) return "dono";
  if (s.includes("ripar")) return "riparare";
  if (s.includes("bar")) return "baratto";
  return "altro";
}
function statusMeta(s) {
  switch (normStatus(s)) {
    case "baratto":
      return { color: "#1d4ed8", label: "B" };
    case "dono":
      return { color: "#10b981", label: "D" };
    case "riparare":
      return { color: "#f59e0b", label: "R" };
    default:
      return { color: "#6d28d9", label: "?" };
  }
}
function markerIcon(statusRaw) {
  const { color, label } = statusMeta(statusRaw);
  const svg = `
  <svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'>
    <defs><filter id='s' x='-50%' y='-50%' width='200%' height='200%'>
      <feDropShadow dx='0' dy='2' stdDeviation='2' flood-color='rgba(0,0,0,.25)'/></filter></defs>
    <g filter='url(#s)'>
      <path d='M24 44c0 0 14-16 14-24A14 14 0 1 0 10 20c0 8 14 24 14 24z' fill='${color}'/>
      <circle cx='24' cy='20' r='10' fill='white'/>
      <text x='24' y='23' text-anchor='middle' font-family="Inter, Arial" font-size='12' font-weight='700' fill='${color}'>${label}</text>
    </g>
  </svg>`;
  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: { width: 36, height: 36 },
    anchor: { x: 18, y: 36 },
  };
}
function thumbOf(it) {
  return (
    it?.imageUrl ||
    it?.image ||
    (Array.isArray(it?.images) ? it.images[0] : "") ||
    ""
  );
}

/* ================= Page ================= */
export default function MapView() {
  const mapRef = useRef(null);

  const [items, setItems] = useState([]);
  const [center, setCenter] = useState(AOSTA_CENTER);
  const [myPos, setMyPos] = useState(null);
  const [selected, setSelected] = useState(null);

  const [radiusKm, setRadiusKm] = useState(5);
  const [applyRadius, setApplyRadius] = useState(true);

  const [q, setQ] = useState("");
  const [filters, setFilters] = useState({
    baratto: true,
    dono: true,
    riparare: true,
    altro: true,
  });

  const [loading, setLoading] = useState(true);

  /* --- Load oggetti --- */
  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        setLoading(true);
        const r = await fetch(`${API_BASE}/api/items`);
        const data = await r.json();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
          ? data.items
          : [];
        if (!abort) setItems(list);
      } catch {
        if (!abort) setItems([]);
      } finally {
        if (!abort) setLoading(false);
      }
    })();
    return () => (abort = true);
  }, []);

  /* --- Filtri --- */
  const visibleItems = useMemo(() => {
    let arr = items.map(it => ({ it, pos: getLatLng(it) })).filter(x => !!x.pos);

    arr = arr.filter(({ it }) => filters[normStatus(it.status)]);

    if (q.trim()) {
      const qq = q.trim().toLowerCase();
      arr = arr.filter(({ it }) => String(it.title || "").toLowerCase().includes(qq));
    }

    if (applyRadius) {
      arr = arr.filter(({ pos }) => km(center, pos) <= radiusKm);
    }

    return arr;
  }, [items, filters, q, center, applyRadius, radiusKm]);

  const countVisible = visibleItems.length;

  /* --- Actions --- */
  function recenterAosta() {
    setCenter(AOSTA_CENTER);
    setApplyRadius(false);
    setSelected(null);
  }
  function locateMe() {
    if (!navigator.geolocation) return alert("Geolocalizzazione non supportata");
    navigator.geolocation.getCurrentPosition(
      p => {
        const pos = { lat: p.coords.latitude, lng: p.coords.longitude };
        setMyPos(pos);
        setCenter(pos);
        setApplyRadius(true);
      },
      () => alert("Impossibile ottenere la posizione.")
    );
  }
  function focusOn(pos, it) {
    if (mapRef.current && pos) {
      mapRef.current.panTo(pos);
      mapRef.current.setZoom(14);
    }
    setSelected(it);
  }

  return (
    <div className="rz-mapwrap">
      <style>{css}</style>

      {/* ------- Controls ------- */}
      <div className="map-controls">
        <button className="mc-btn" onClick={recenterAosta}>Centro Aosta</button>
        <button className="mc-btn" onClick={locateMe}>La mia posizione</button>

        <input
          className="mc-search"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Cerca titolo…"
        />

        <label>Raggio: {radiusKm} km</label>
        <input
          type="range"
          min={1}
          max={20}
          step={0.5}
          value={radiusKm}
          onChange={e => setRadiusKm(Number(e.target.value))}
        />

        <div className="mc-counter">{loading ? "…" : `${countVisible} oggetti`}</div>
      </div>

      {/* ------- Map ------- */}
      <GoogleMap
        mapContainerClassName="map-canvas"
        center={center}
        zoom={13}
        onLoad={m => (mapRef.current = m)}
        options={{
          clickableIcons: false, streetViewControl: false, mapTypeControl: false
        }}
        onClick={() => setSelected(null)}
      >
        {myPos && <MarkerF position={myPos} title="Tu sei qui" />}
        <CircleF
          center={center}
          radius={radiusKm * 1000}
          options={{
            strokeColor: "#6D28D9", strokeOpacity: 0.9, strokeWeight: 1.5,
            fillColor: "#6D28D9", fillOpacity: 0.12
          }}
        />

        {visibleItems.map(({ it, pos }) => (
          <MarkerF
            key={String(it._id || it.id)}
            position={pos}
            title={it.title || "Oggetto"}
            icon={markerIcon(it.status)}
            onClick={() => setSelected(it)}
          />
        ))}
      </GoogleMap>

      {/* ------- Sidebar ------- */}
      <aside className="map-side">
        <div className="side-head">Bazar visibili</div>
        <div className="side-list">
          {visibleItems.map(({ it, pos }) => (
            <button
              key={String(it._id || it.id)}
              className="owner-card"
              onClick={() => focusOn(pos, it)}
            >
              <div className="owner-name">{it.ownerEmail || it.owner || "—"}</div>
              <img
                src={thumbOf(it)}
                alt={it.title}
                onError={e => { e.currentTarget.style.display = "none"; }}
              />
            </button>
          ))}
        </div>
      </aside>

      {/* ------- Selected item ------- */}
      {selected && (
        <div className="map-card">
          <div className="mc-title">{selected.title || "Oggetto"}</div>
          <div className="mc-row">
            <span className="mc-owner">di: {selected.ownerEmail || selected.owner || "—"}</span>
          </div>
          <div className="mc-thumb">
            {thumbOf(selected) ? (
              <img src={thumbOf(selected)} alt="" onError={e => e.currentTarget.remove()} />
            ) : (
              <div className="mc-thumb-empty">Nessuna immagine</div>
            )}
          </div>
          <a className="mc-link" href={`/item/${selected._id || selected.id}`}>Apri scheda</a>
          <button className="mc-close" onClick={() => setSelected(null)}>Chiudi</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- CSS ---------------- */
const css = `
.rz-mapwrap { position: relative; }
.map-canvas { width: 100%; height: calc(100vh - 120px); }

/* Controls */
.map-controls {
  position: absolute; top: 12px; left: 12px; right: 320px; z-index: 5;
  display: flex; gap: 8px; align-items: center; background: #fff;
  padding: 8px; border: 1px solid #ddd; border-radius: 12px;
}
.mc-btn { padding: 6px 12px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.mc-btn:hover { filter: brightness(0.98); }
.mc-select, .mc-search {
  padding: 6px 10px; border-radius: 8px; border: 1px solid #ccc; font-weight: 700;
}
.mc-counter { margin-left: auto; font-size: 13px; font-weight: 700; color: #555; }

/* Sidebar */
.map-side {
  position: absolute; right: 12px; top: 12px; bottom: 12px; width: 300px; z-index: 6;
  background: #fff; border: 1px solid #ddd; border-radius: 12px; overflow-y: auto;
  padding: 10px;
}
.side-head { font-weight: 900; margin-bottom: 8px; }
.side-list { display: flex; flex-direction: column; gap: 6px; }
.owner-card {
  display: block; text-align: left; padding: 6px; background: #fafafa;
  border: 1px solid #ddd; border-radius: 8px; cursor: pointer;
  display: flex; gap: 8px; align-items: center;
}
.owner-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
.owner-name { font-weight: 800; flex: 1; }
.owner-card img {
  width: 60px; height: 40px; object-fit: cover; border-radius: 6px;
}

/* Selected card */
.map-card {
  position: absolute; right: 12px; bottom: 12px; z-index: 7; width: 300px;
  background: #fff; border: 1px solid #ddd; border-radius: 12px;
  padding: 10px; display: grid; gap: 8px;
  box-shadow: 0 12px 24px rgba(0,0,0,0.15);
}
.mc-title { font-weight: 900; font-size: 16px; }
.mc-owner { font-size: 13px; color: #555; }
.mc-thumb {
  background: #f5f5f5; border: 1px solid #ddd; border-radius: 8px;
  aspect-ratio: 4/3; overflow: hidden; display: grid; place-items: center;
}
.mc-thumb img { width: 100%; height: 100%; object-fit: cover; }
.mc-thumb-empty { font-size: 13px; color: #888; }
.mc-link {
  text-decoration: none; font-weight: 700; color: #1d4ed8; display: inline-block;
}
.mc-close {
  padding: 6px 10px; border-radius: 8px; background: #f0f0f0; border: none;
  font-weight: 700; cursor: pointer; align-self: end;
}
.mc-close:hover { filter: brightness(0.95); }

/* Responsive */
@media(max-width: 768px) {
  .map-controls { right: 12px; flex-wrap: wrap; }
  .map-side, .map-card { width: 90vw; }
}
`;
