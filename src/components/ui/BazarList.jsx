import React from "react";
import "./BazarList.css";

export default function BazarList({ bazars = [], onSelect }) {
  if (!bazars.length) {
    return (
      <div className="bazarlist-empty">
        Nessun bazar visibile nell’area selezionata.
      </div>
    );
  }

  return (
    <div className="bazarlist">
      {bazars.map((bz) => {
        const img = bz.previewImage || "/placeholder.png"; // segnaposto se non c’è immagine
        const count = bz.count || (bz.items ? bz.items.length : 0);

        return (
          <div
            key={bz.owner}
            className="bazar-card"
            onClick={() => onSelect?.(bz)}
          >
            <img src={img} alt={bz.owner} className="bazar-thumb" />
            <div className="bazar-info">
              <div className="bazar-owner">{bz.owner}</div>
              <div className="bazar-count">{count} oggetti</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
