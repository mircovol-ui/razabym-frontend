// src/components/Toast.jsx
import { useEffect } from "react";

export default function Toast({ message, kind="success", onClose, timeout=2500 }) {
  useEffect(() => {
    const t = setTimeout(onClose, timeout);
    return () => clearTimeout(t);
  }, [onClose, timeout]);
  const cls = kind === "error" ? "bg-red-600" : "bg-green-600";
  return (
    <div className={`fixed bottom-4 right-4 text-white ${cls} px-4 py-2 rounded-lg shadow-lg`}>
      {message}
    </div>
  );
}
