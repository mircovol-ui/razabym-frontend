// src/components/ItemCard.jsx
export default function ItemCard({ item }) {
  const status = (item.status || "baratto").toLowerCase();

  // Palette allineata ai marker
  const badge =
    status === "donazione"
      ? "bg-emerald-100 text-emerald-700" // verde = donazione
      : status === "da riparare"
      ? "bg-orange-100 text-orange-700" // arancione = da riparare
      : "bg-blue-100 text-blue-700"; // blu = baratto (default)

  // badge owner (utente1/utente2)
  const owner = item.owner || item.user || item.createdBy || "?";
  const ownerNorm = String(owner).toLowerCase();

  let ownerColor = "#E5E7EB"; // default grigio
  if (ownerNorm.includes("utente1") || ownerNorm.includes("user1"))
    ownerColor = "#C084FC"; // viola
  else if (ownerNorm.includes("utente2") || ownerNorm.includes("user2"))
    ownerColor = "#FDBA74"; // arancione

  return (
    <div className="border rounded-xl overflow-hidden hover:shadow-sm transition relative">
      <div className="aspect-[4/3] bg-gray-100 relative">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full grid place-items-center text-gray-400 text-sm">
            Nessuna immagine
          </div>
        )}

        {/* Badge owner */}
        <span
          className="absolute top-2 right-2 text-xs px-2 py-1 rounded-full font-semibold shadow"
          style={{ backgroundColor: ownerColor, color: "#111827" }}
        >
          {owner}
        </span>
      </div>

      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="font-medium line-clamp-1">
            {item.title || "Senza titolo"}
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full shrink-0 ${badge}`}
          >
            {status}
          </span>
        </div>

        {item.description && (
          <div className="text-sm text-gray-600 line-clamp-2">
            {item.description}
          </div>
        )}

        <div className="text-xs text-gray-400">
          {typeof item.latitude === "number" && typeof item.longitude === "number"
            ? `lat: ${item.latitude}  lng: ${item.longitude}`
            : "coordinate non indicate"}
        </div>
      </div>
    </div>
  );
}
