import { useEffect, useRef } from "react";
import "../../styles/map.css";
import { toNum } from "../../lib/format";

/**
 * Marker Razabym con AdvancedMarkerElement.
 * Usa eventuali coordinate "spiderfizzate" (_lat/_lng) se presenti.
 */
export default function MapMarkers({
  map,
  items,
  activeId,
  onSelect,
  onMarkersChange,
}) {
  const markersRef = useRef([]);

  useEffect(() => {
    if (!map) return;

    // pulizia
    markersRef.current.forEach(m => (m.map = null));
    markersRef.current = [];

    const markers = [];

    for (const it of items || []) {
      const lat = toNum(it._lat ?? it.lat ?? it.latitude);
      const lng = toNum(it._lng ?? it.lng ?? it.longitude);
      if (lat === null || lng === null) continue;

      const st = String(it.status || "").toLowerCase();
      const stateClass =
        st.includes("don") || st.includes("gratis")
          ? "rz-pin--donazione"
          : st.includes("ripar")
          ? "rz-pin--riparare"
          : "rz-pin--baratto";

      const root = document.createElement("div");
      root.className =
        `rz-pin ${stateClass}` +
        (String(activeId) === String(it._id) ? " rz-pin--active" : "");
      root.title = it.title || "Oggetto";

      const core = document.createElement("div");
      core.className = "rz-pin-core";
      const icon = document.createElement("div");
      icon.className = "rz-pin-icon";
      core.appendChild(icon);
      root.appendChild(core);

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat, lng },
        content: root,
        zIndex: String(activeId) === String(it._id) ? 200 : 0,
        // evita che un marker nasconda altri marker vicini
        collisionBehavior: google.maps.CollisionBehavior.REQUIRED,
      });

      marker.addListener("gmp-click", () => onSelect?.(it));
      markers.push(marker);
    }

    markersRef.current = markers;
    onMarkersChange?.(markers);

    return () => {
      markersRef.current.forEach(m => (m.map = null));
      markersRef.current = [];
      onMarkersChange?.([]);
    };
  }, [map, items]);

  useEffect(() => {
    if (!markersRef.current.length) return;
    markersRef.current.forEach((m, idx) => {
      const it = items[idx];
      if (!it || !m.content) return;
      if (String(it._id) === String(activeId)) {
        m.content.classList.add("rz-pin--active");
        m.zIndex = 200;
      } else {
        m.content.classList.remove("rz-pin--active");
        m.zIndex = 0;
      }
    });
  }, [activeId, items]);

  return null;
}

