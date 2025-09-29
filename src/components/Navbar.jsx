// src/components/Navbar.jsx
import { Link, NavLink } from "react-router-dom";
import React, { useState, useEffect } from "react";

// ====================== UserSwitcher ======================
function UserSwitcher() {
  const users = ["utente1", "utente2", "mirko"];
  const [current, setCurrent] = useState(
    localStorage.getItem("rz_current_user") || "utente1"
  );

  function switchUser(u) {
    localStorage.setItem("rz_current_user", u);
    setCurrent(u);
    // Avvisa gli altri componenti (es. Bazar.jsx) che l'utente è cambiato
    window.dispatchEvent(new Event("storage"));
  }

  useEffect(() => {
    const handler = () => {
      const u = localStorage.getItem("rz_current_user") || "utente1";
      setCurrent(u);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  return (
    <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
      {users.map((u) => (
        <button
          key={u}
          onClick={() => switchUser(u)}
          style={{
            padding: "6px 10px",
            borderRadius: 8,
            border: current === u ? "2px solid #6D28D9" : "1px solid #ddd",
            background: current === u ? "#ede9fe" : "#fff",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {u}
        </button>
      ))}
    </div>
  );
}

// ====================== Navbar principale ======================
export default function Navbar() {
  return (
    <header style={{ background: "#6a1b9a", color: "#fff" }}>
      <nav
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "10px 16px",
        }}
      >
        <Link
          to="/mappa"
          style={{
            color: "#fff",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Razabym
        </Link>

        <NavLink
          to="/mappa"
          style={({ isActive }) => ({
            color: "#fff",
            textDecoration: isActive ? "underline" : "none",
          })}
        >
          Mappa
        </NavLink>

        <NavLink
          to="/aggiungi"
          style={({ isActive }) => ({
            color: "#fff",
            textDecoration: isActive ? "underline" : "none",
          })}
        >
          Aggiungi
        </NavLink>

        {/* 👇 Switcher utente */}
        <UserSwitcher />
      </nav>
    </header>
  );
}
