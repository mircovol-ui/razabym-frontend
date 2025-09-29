// src/components/Badge.jsx
export default function Badge({ status }) {
  const map = {
    in_attesa: "bg-gray-200 text-gray-800",
    controproposta: "bg-amber-200 text-amber-900",
    accettata: "bg-green-200 text-green-900",
    rifiutata: "bg-red-200 text-red-900",
    reserved: "bg-purple-200 text-purple-900",
  };
  const cls = map[status] || "bg-gray-200 text-gray-800";
  return <span className={`px-2 py-1 rounded text-sm font-medium ${cls}`}>{status}</span>;
}
