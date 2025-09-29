// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { GoogleMap, MarkerF } from "@react-google-maps/api";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

/* ================= Helpers Marker Razabym ================= */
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

/* ================= Home Page ================= */
export default function Home() {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/items`);
        const data = await r.json();
        setItems(Array.isArray(data) ? data : data.items || []);
      } catch (err) {
        console.error("Errore caricamento oggetti", err);
        setItems([]);
      }
    })();
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <h1>Razabym: il vero baratto in città <em>face to face</em></h1>
        <p>
          Scambia, dona, oggetti di modico valore, rotti, da riparare
          Un nuovo modo di dare valore a tutto senza spreco.
        </p>
        <div className="hero-buttons">
          <button onClick={() => navigate("/bazar")}>Apri il Bazar</button>
          <button onClick={() => navigate("/map")}>Guarda la mappa</button>
          <button onClick={() => navigate("/inbox")}>Apri Inbox</button>
        </div>
      </section>

      {/* Mini Mappa */}
      <section className="map-preview">
        <h2>Anteprima mappa</h2>
        <GoogleMap
          mapContainerClassName="mini-map"
          center={{ lat: 45.737, lng: 7.317 }}
          zoom={12}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
          }}
        >
          {items.map(it => {
            const lat = it.coords?.lat || it.location?.lat;
            const lng = it.coords?.lng || it.location?.lng;
            if (!lat || !lng) return null;
            return (
              <MarkerF
                key={it._id}
                position={{ lat, lng }}
                title={it.title}
                icon={markerIcon(it.status)}
                onClick={() => navigate(`/item/${it._id}`)}
              />
            );
          })}
        </GoogleMap>
        <div className="map-btn">
          <button onClick={() => navigate("/about")}>
            Scopri come funziona Razabym
          </button>
        </div>
      </section>

      {/* Ultimi oggetti */}
      <section className="latest-items">
        <h2>Ultimi oggetti</h2>
        <div className="item-list">
          {items.slice(0, 5).map(it => (
            <div
              key={it._id}
              className="item-card"
              onClick={() => navigate(`/item/${it._id}`)}
            >
              <img src={thumbOf(it)} alt={it.title} />
              <div className="item-info">
                <strong>{it.title}</strong>
                <span>di {it.ownerEmail || it.owner || "—"}</span>
              </div>
            </div>
          ))}
        </div>
        <button className="see-more" onClick={() => navigate("/bazar")}>
          Vedi tutti
        </button>
      </section>

      {/* Perché Razabym */}
      <section className="about-razabym">
        <h2>Perché Razabym è diverso</h2>
        <div className="features">
          <div className="feature">
            <h3>1) Bazar multi-oggetti</h3>
            <p>Metti in vetrina tanti oggetti anche di modico valore e lascia che siano le combinazioni a creare l’accordo.</p>
          </div>
          <div className="feature">
            <h3>2) Interessi → chat → accordo</h3>
            <p>Premi “Interessa” su un oggetto: si sblocca la chat con l’altro bazar per costruire la proposta liberamente.</p>
          </div>
          <div className="feature">
            <h3>3) Dono & riparazioni</h3>
            <p>C’è spazio anche per i regali e per gli oggetti da riparare, così ogni oggetto trova un nuovo ciclo di vita.</p>
          </div>
          <div className="feature">
            <h3>4) Radar interessi</h3>
            <p>Vedi a colpo d’occhio interessi inviati, ricevuti e match reciproci, per capire subito dove vale la pena controproporre.</p>
          </div>
        </div>
        <div className="about-btn">
          <button onClick={() => navigate("/about")}>Scopri di più</button>
        </div>
      </section>

      {/* CTA finale */}
      <section className="cta-final">
        <h2>Pronto a iniziare?</h2>
        <button onClick={() => navigate("/bazar")}>Entra nel Bazar</button>
        <button onClick={() => navigate("/map")}>Apri la mappa</button>
      </section>
    </div>
  );
}
