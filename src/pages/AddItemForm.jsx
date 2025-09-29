import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useJsApiLoader, GoogleMap, Marker } from "@react-google-maps/api";
import { auth } from "../lib/firebase";
import { fetchWithAuth } from "../lib/fetchWithAuth";

/* ------------------ stile leggero incorporato ------------------ */
const formCSS = `
.rz-card{border:1px solid #e5e7eb;border-radius:16px;background:#fff}
.rz-form{max-width:1100px;margin:16px auto;padding:16px}
.rz-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.rz-field{display:grid;gap:6px}
.rz-label{font-weight:800;font-size:13px}
.rz-input,.rz-textarea,.rz-select{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;background:#fff}
.rz-textarea{min-height:90px;resize:vertical}
.rz-actions{display:flex;gap:8px;justify-content:flex-start}
.btn{border:1px solid #e5e7eb;border-radius:10px;padding:10px 14px;font-weight:800;background:#fff}
.btn-brand{background:#111827;color:#fff;border-color:#111827}
.btn-ghost{background:#fff}
.rz-help{font-size:12px;color:#6b7280}
.map-wrap{height:320px;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden}
.preview{display:grid;place-items:center;height:320px;border:1px dashed #e5e7eb;border-radius:12px;background:#fafafa}
`;

const toNumber = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(String(v).trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export default function AddItemForm() {
  const navigate = useNavigate();

  const envLat = Number(import.meta.env.VITE_MAP_LAT) || 45.737;
  const envLng = Number(import.meta.env.VITE_MAP_LNG) || 7.322;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Baratto");
  const [latitude, setLatitude] = useState(String(envLat).replace(".", ","));
  const [longitude, setLongitude] = useState(String(envLng).replace(".", ","));
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const { isLoaded } = useJsApiLoader({
    id: "gmap",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  const latNum = useMemo(() => toNumber(latitude), [latitude]);
  const lngNum = useMemo(() => toNumber(longitude), [longitude]);

  const center = useMemo(
    () =>
      latNum != null && lngNum != null
        ? { lat: latNum, lng: lngNum }
        : { lat: envLat, lng: envLng },
    [latNum, lngNum, envLat, envLng]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      alert("Inserisci un titolo.");
      return;
    }
    const lat = toNumber(latitude);
    const lng = toNumber(longitude);
    if (lat == null || lng == null) {
      alert("Latitudine/Longitudine non valide.");
      return;
    }

    try {
      setSaving(true);

      const user = auth.currentUser;
      if (!user) {
        alert("Utente non loggato.");
        setSaving(false);
        return;
      }

      // 1. Upload immagine su Cloudinary (se presente)
      let imageUrl = "";
      if (file) {
        const data = new FormData();
        data.append("file", file);
        data.append("upload_preset", "razabym_unsigned");
        data.append("cloud_name", "difvy2agw");

        const uploadRes = await fetch(
          "https://api.cloudinary.com/v1_1/difvy2agw/image/upload",
          { method: "POST", body: data }
        );
        const uploadJson = await uploadRes.json();
        if (uploadJson.secure_url) {
          imageUrl = uploadJson.secure_url;
        } else {
          console.error("Errore Cloudinary:", uploadJson);
          alert("Upload immagine fallito.");
          setSaving(false);
          return;
        }
      }

      // 2. Invio JSON al backend
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        latitude: lat,
        longitude: lng,
        imageUrl,
      };

      const res = await fetchWithAuth("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("Item creato:", res);
      alert("Oggetto salvato!");
      navigate("/bazar");
    } catch (err) {
      console.error(err);
      alert("Errore nel salvataggio dell’oggetto.");
    } finally {
      setSaving(false);
    }
  }

  function myPosition() {
    if (!navigator.geolocation) {
      alert("Geolocalizzazione non disponibile.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: la, longitude: lo } = pos.coords;
        setLatitude(String(la).replace(".", ","));
        setLongitude(String(lo).replace(".", ","));
      },
      () => alert("Impossibile ottenere la posizione.")
    );
  }

  return (
    <div className="rz-form">
      <style>{formCSS}</style>

      <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12 }}>
        Aggiungi oggetto
      </h1>

      <form onSubmit={handleSubmit} className="rz-grid">
        {/* COLONNA SINISTRA */}
        <div
          className="rz-card"
          style={{ padding: 16, display: "grid", gap: 12 }}
        >
          <div className="rz-field">
            <label className="rz-label">Titolo *</label>
            <input
              className="rz-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Es. Bicicletta blu"
              required
            />
          </div>

          <div className="rz-field">
            <label className="rz-label">Descrizione</label>
            <textarea
              className="rz-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Dettagli utili, condizioni, ecc."
            />
          </div>

          <div className="rz-field">
            <label className="rz-label">Stato *</label>
            <select
              className="rz-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Baratto">Baratto</option>
              <option value="Dono">Dono</option>
              <option value="Da riparare">Da riparare</option>
            </select>
          </div>

          <div
            className="rz-grid"
            style={{ gridTemplateColumns: "1fr auto 1fr auto" }}
          >
            <div className="rz-field">
              <label className="rz-label">Latitudine *</label>
              <input
                className="rz-input"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="es. 45,737"
              />
            </div>

            <div className="rz-field" style={{ alignSelf: "end" }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={myPosition}
              >
                📍 Mia posizione
              </button>
            </div>

            <div className="rz-field">
              <label className="rz-label">Longitudine *</label>
              <input
                className="rz-input"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="es. 7,322"
              />
            </div>

            <div className="rz-field" style={{ alignSelf: "end" }}>
              <span className="rz-help">Accetto virgola o punto</span>
            </div>
          </div>

          <div className="rz-field">
            <label className="rz-label">Immagine (opzionale)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <div className="rz-help">
              Verrà caricata su Cloudinary (preset{" "}
              <code>razabym_unsigned</code>).
            </div>
          </div>

          <div className="rz-actions">
            <button className="btn btn-brand" disabled={saving}>
              {saving ? "Salvo…" : "Salva"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setTitle("");
                setDescription("");
                setStatus("Baratto");
                setLatitude(String(envLat).replace(".", ","));
                setLongitude(String(envLng).replace(".", ","));
                setFile(null);
              }}
            >
              Pulisci
            </button>
          </div>
        </div>

        {/* COLONNA DESTRA */}
        <div
          className="rz-card"
          style={{ padding: 16, display: "grid", gap: 12 }}
        >
          <div className="rz-field">
            <label className="rz-label">
              Mappa (clicca per impostare le coordinate)
            </label>
            <div className="map-wrap">
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={{ width: "100%", height: "100%" }}
                  center={center}
                  zoom={13}
                  onClick={(e) => {
                    const la = e.latLng?.lat();
                    const lo = e.latLng?.lng();
                    if (typeof la === "number" && typeof lo === "number") {
                      setLatitude(String(la).replace(".", ","));
                      setLongitude(String(lo).replace(".", ","));
                    }
                  }}
                  options={{
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: false,
                  }}
                >
                  {latNum != null && lngNum != null && (
                    <Marker position={{ lat: latNum, lng: lngNum }} />
                  )}
                </GoogleMap>
              ) : (
                <div className="preview">Carico la mappa…</div>
              )}
            </div>
            <div className="rz-help">
              Suggerimento: puoi anche usare “📍 Mia posizione”.
            </div>
          </div>

          <div className="rz-field">
            <label className="rz-label">Anteprima</label>
            <div className="preview">
              {file ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  style={{
                    maxHeight: "100%",
                    maxWidth: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <span className="rz-help">Nessuna immagine selezionata</span>
              )}
            </div>
          </div>

          <div className="rz-field" style={{ marginTop: 6 }}>
            <div className="rz-label">Aiuto rapido</div>
            <ul className="rz-help">
              <li>
                Lat/Lng accettano anche la virgola (es. 45,737 – 7,322).
              </li>
              <li>
                Cliccando sulla mappa si compilano automaticamente le
                coordinate.
              </li>
              <li>
                Stato: <b>Baratto</b> / <b>Dono</b> / <b>Da riparare</b>.
              </li>
            </ul>
          </div>
        </div>
      </form>
    </div>
  );
}
