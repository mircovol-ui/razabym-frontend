import { useEffect, useRef } from "react";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
// Icona cluster brand Razabym, dimensione adattiva
function makeClusterIcon(count, zoom = 12) {
  const MIN = 34;        // dimensione minima (px)
  const MAX = 74;        // massima: alza a 84 se li vuoi ancora più grossi
  const sizeBase = MIN + Math.sqrt(count) * 6;
  const zoomBoost = 1 + Math.max(0, (zoom - 12)) * 0.06;
  const S = Math.round(Math.min(MAX, sizeBase * zoomBoost));

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
    <defs>
      <filter id="drop" x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,.25)"/>
      </filter>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stop-color="#6D28D9"/>
        <stop offset="50%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#EC4899"/>
      </linearGradient>
    </defs>
    <g filter="url(#drop)">
      <circle cx="${S/2}" cy="${S/2}" r="${S/2 - 2}" fill="url(#g)"/>
      <circle cx="${S/2}" cy="${S/2}" r="${S/2 - 8}" fill="#ffffff"/>
      <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
            font-family="Inter, Arial" font-size="${Math.round(S*0.38)}" font-weight="900"
            fill="#111827">${count}</text>
    </g>
  </svg>`;

  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: { width: S, height: S },
    anchor: { x: S / 2, y: S / 2 },
  };
}

/**
 * Clusterer con renderer custom Razabym
 */
export default function Clusterer({ map, markers }) {
  const clusterRef = useRef(null);

  useEffect(() => {
    if (!map) return;

    // reset precedente
    if (clusterRef.current) {
      clusterRef.current.clearMarkers();
      clusterRef.current.setMap(null);
      clusterRef.current = null;
    }

    if (!markers?.length) return;

    const renderer = {
      render: ({ count, position }) => {
        const el = document.createElement("div");
        el.className = "rz-cluster";
        if (count >= 100) el.classList.add("rz-cluster--xl");
        else if (count >= 50) el.classList.add("rz-cluster--l");
        else if (count >= 10) el.classList.add("rz-cluster--m");
        el.innerHTML = `<span>${count}</span>`;

        return new google.maps.marker.AdvancedMarkerElement({
          position,
          content: el,
          zIndex: Number.MAX_SAFE_INTEGER,
        });
      },
    };

    clusterRef.current = new MarkerClusterer({
      map,
      markers,
      renderer,
      // cluster più corposi e visibili
      algorithmOptions: {
        maxZoom: 17,
        minimumClusterSize: 3,
      },
    });

    return () => {
      if (clusterRef.current) {
        clusterRef.current.clearMarkers();
        clusterRef.current.setMap(null);
        clusterRef.current = null;
      }
    };
  }, [map, markers]);

  return null;
}
