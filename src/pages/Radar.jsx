import React, { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/fetchWithAuth";
import { auth } from "../lib/firebase";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function Radar() {
  const [mine, setMine] = useState([]);
  const [others, setOthers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        setLoading(true);

        const me =
          localStorage.getItem("rz_user_email") || auth.currentUser?.email;
        if (!me) throw new Error("Utente non loggato");

        // 👇 sempre con header esplicito
        const url = `${API_BASE}/api/radar?user=${encodeURIComponent(me)}`;

        const data = await fetchWithAuth(url, {
          method: "GET",
          headers: {
            "x-user-email": me,
            "Content-Type": "application/json",
          },
        });

        if (abort) return;
        setMine(data.mine || []);
        setOthers(data.others || []);
        setErr("");
      } catch (e) {
        if (!abort) setErr(e.message);
      } finally {
        if (!abort) setLoading(false);
      }
    })();

    return () => {
      abort = true;
    };
  }, []);

  return (
    <div className="rz-page">
      <h2 style={{ color: "#6d28d9", marginBottom: "12px" }}>Radar scambi</h2>

      {loading ? (
        <div>Caricamento radar…</div>
      ) : err ? (
        <div style={{ color: "red" }}>Errore radar: {err}</div>
      ) : (
        <>
          <div className="rz-section">
            <h3>💜 Oggetti che piacciono a me</h3>
            {mine.length === 0 ? (
              <div className="rz-empty">Nessun interesse ancora</div>
            ) : (
              <ul>
                {mine.map((it) => (
                  <li key={it._id}>{it.title || "Oggetto"}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rz-section">
            <h3>👤 Gente interessata alle mie cose</h3>
            {others.length === 0 ? (
              <div className="rz-empty">Nessuno ha mostrato interesse</div>
            ) : (
              <ul>
                {others.map((it) => (
                  <li key={it._id}>
                    {it.from}: {it.item?.title || "Oggetto"}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
