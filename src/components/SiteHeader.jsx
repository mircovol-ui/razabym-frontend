// src/components/SiteHeader.jsx
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase.js"; // ✅ collegato al tuo firebase.js
import "./header.css";

export default function SiteHeader() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  /* -------------------------
     Effetto: controlla login Firebase
  ------------------------- */
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      if (u) {
        setUser(u);
        localStorage.setItem("rz_user_id", u.uid);
        localStorage.setItem(
          "rz_current_user",
          u.displayName || u.email || u.uid
        );
      } else {
        setUser(null);
        localStorage.removeItem("rz_user_id");
        localStorage.removeItem("rz_current_user");
      }
    });
    return () => unsub();
  }, []);

  /* -------------------------
     Azioni: Login / Logout
  ------------------------- */
  async function doLogin() {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        setUser(res.user);
        localStorage.setItem("rz_user_id", res.user.uid);
        localStorage.setItem(
          "rz_current_user",
          res.user.displayName || res.user.email || res.user.uid
        );
      }
    } catch (err) {
      console.error("❌ Errore login:", err);
      alert("Errore login: " + err.message);
    }
  }

  async function doLogout() {
    try {
      await signOut(auth);
      setUser(null);
      localStorage.removeItem("rz_user_id");
      localStorage.removeItem("rz_current_user");
      navigate("/");
    } catch (err) {
      console.error("❌ Errore logout:", err);
    }
  }

  /* -------------------------
     Render
  ------------------------- */
  return (
    <header className="rz-header">
      <div className="rz-header__inner">
        {/* LOGO */}
        <div
          className="rz-logo"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          <span className="rz-logo__text">Razabym</span>
        </div>

        {/* NAV */}
        <nav className="rz-nav">
          <NavLink to="/home" className="rz-nav__link">
            Home
          </NavLink>
          <NavLink to="/mappa" className="rz-nav__link">
            Mappa
          </NavLink>
          <NavLink to="/bazar" className="rz-nav__link">
            Bazar
          </NavLink>
          <NavLink to="/inbox" className="rz-nav__link">
            Inbox
          </NavLink>
          <NavLink to="/radar" className="rz-nav__link">
            Radar
          </NavLink>
        </nav>

        {/* AZIONI (Aggiungi + Login/Logout) */}
        <div className="rz-actions">
          <button
            className="rz-btn rz-btn--primary"
            onClick={() => navigate("/aggiungi")}
          >
            + Aggiungi
          </button>

          {!user ? (
            <button className="rz-btn rz-btn--light" onClick={doLogin}>
              Login con Google
            </button>
          ) : (
            <div className="rz-user">
              <img
                src={user.photoURL || "/default-avatar.png"}
                alt="avatar"
                className="rz-user__avatar"
              />
              <span className="rz-user__name">
                {user.displayName || user.email}
              </span>
              <button className="rz-btn rz-btn--ghost" onClick={doLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
