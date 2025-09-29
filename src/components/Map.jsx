// src/components/Map.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { api } from "../config/api";

const CONTAINER_STYLE = { width: "100%", height: "calc(100vh - 64px)" }; // pieno schermo sotto navbar
const AOSTA_CENTER = { lat: 45.737, lng: 7.322 };
const DEFAULT_ZOOM = 11;

export default function Map() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const libraries = useMemo(() => ["places"], []);
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  // carica oggetti dal backend
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await api.get("/api/items");
        if (!alive) return;
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Errore caricamento items:", err);
        setItems([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const onMapLoad = useCallback((map) => {
    // opzionale: fit bounds se vuoi
    if (!items?.length) return;
    const bounds = new window.google.maps.LatLngBounds();
    items.forEach((it) => {
      const c = it?.location?.coordinates;
      if (Array.isArray(c) && c.length === 2) {
        const pos = { lat: c[1], lng: c[0] }; // [lng,lat] -> {lat,lng}
        bounds.extend(pos);
      }
    });
    if (!bounds.isEmpty()) map.fitBounds(bounds, 64);
  }, [items]);

  if (loadError) return <div>Errore caricamento Google Maps</div>;
  if (!isLoaded) return <div>Caricamento mappa…</div>;
  if (loading) return <div>Caricamento oggetti…</div>;

  return (
    <GoogleMap
      mapContainerStyle={CONTAINER_STYLE}
      center={AOSTA_CENTER}
      zoom={DEFAULT_ZOOM}
      onLoad={(m) => setMap(m)}
onUnmount={() => setMap(null)}
      options={{
        fullscreenControl: true,
        streetViewControl: false,
        mapTypeControl: true,
      }}
    >
      {items.map((it) => {
        const coords = it?.location?.coordinates;
        if (!Array.isArray(coords) || coords.length !== 2) return null;

        const position = { lat: coords[1], lng: coords[0] }; // conversione corretta

        return (
          <Marker
            key={it._id}
            position={position}
            title={it.title || ""}
          />
        );
      })}
    </GoogleMap>
  );
}
