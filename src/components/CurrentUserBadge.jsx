// src/components/CurrentUserBadge.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { googleLogout } from "@react-oauth/google";

/* ---------------- Helpers ---------------- */
function readCurrentUser() {
  const keys = ["rz_user_id", "user", "userId", "username", "currentUser"];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v && String(v).trim()) return String(v).trim();
  }
  return null;
}

function clearCurrentUser() {
  ["rz_user_id", "user", "userId", "username", "currentUser"].forEach((k) =>
    localStorage.removeItem(k)
  );
}

/* ---------------- Component ---------------- */
export default function CurrentUserBadge() {
  const navigate = useNavigate();
  const [user, setUser] = useState(readCurrentUser());

  useEffect(() => {
    setUser(readCurrentUser());
  }, []);

  function handleLogout() {
    try {
      googleLogout(); // disconnette da Google
    } catch (err) {
      console.error("Errore durante il logout:", err);
    }
    clearCurrentUser();
    setUser(null);
    navigate("/login");
  }

  if (!user) return null;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span
        style={{
          background: "#9333EA",
          color: "#fff",
          borderRadius: 999,
          padding: "4px 10px",
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {user}
      </span>
      <button
        onClick={handleLogout}
        style={{
          background: "transparent",
          border: "1px solid rgba(147,51,234,.35)",
          borderRadius: 999,
          padding: "4px 10px",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}
