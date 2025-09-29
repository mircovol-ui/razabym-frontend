// src/components/SmartImage.jsx
import { useMemo, useState } from "react";

/**
 * Immagine resilient: prova src + alternatives in ordine, poi fallback.
 * Evita loop di onError e gestisce objectFit.
 */
export default function SmartImage({
  src,
  alternatives = [],
  fallback = "/assets/logo-razabym.png",
  alt = "",
  style,
  className,
  objectFit = "cover",
}) {
  const sources = useMemo(() => {
    const arr = [src, ...alternatives, fallback].filter(Boolean);
    // deduplica mantenendo l'ordine
    return Array.from(new Set(arr));
  }, [src, alternatives, fallback]);

  const [idx, setIdx] = useState(0);
  const current = sources[Math.min(idx, sources.length - 1)];

  return (
    <img
      src={current}
      alt={alt}
      onError={() => setIdx((i) => Math.min(i + 1, sources.length - 1))}
      style={{ width: "100%", height: "100%", objectFit, ...style }}
      className={className}
    />
  );
}
