// src/components/TopBar.jsx
import { Link, NavLink } from "react-router-dom";

export default function TopBar() {
  return (
    <div
      style={{
        background: "#111827",
        color: "#fff",
        padding: "8px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Logo Razabym */}
      <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <img
          src="/assets/logo-razabym.png"
          alt="Razabym"
          style={{ height: 36, objectFit: "contain" }}
        />
      </Link>

      {/* Menu */}
      <div style={{ display: "flex", gap: 20 }}>
        <NavLink
          to="/mappa"
          style={({ isActive }) => ({
            color: isActive ? "#F57C00" : "#fff",
            fontWeight: "bold",
            textDecoration: "none",
          })}
        >
          Mappa
        </NavLink>
        <NavLink
          to="/bazar"
          style={({ isActive }) => ({
            color: isActive ? "#F57C00" : "#fff",
            fontWeight: "bold",
            textDecoration: "none",
          })}
        >
          Bazar
        </NavLink>
        <NavLink
          to="/inbox"
          style={({ isActive }) => ({
            color: isActive ? "#F57C00" : "#fff",
            fontWeight: "bold",
            textDecoration: "none",
          })}
        >
          Inbox
        </NavLink>
        <NavLink
          to="/aggiungi"
          style={({ isActive }) => ({
            color: isActive ? "#F57C00" : "#fff",
            fontWeight: "bold",
            textDecoration: "none",
          })}
        >
          + Aggiungi
        </NavLink>
      </div>
    </div>
  );
}

