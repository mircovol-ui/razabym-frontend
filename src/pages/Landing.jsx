// src/pages/Landing.jsx
import { useNavigate } from "react-router-dom";

const css = `
.lnd-wrap{max-width:1100px;margin:0 auto;padding:28px 16px}
.lnd-hero{display:grid;gap:10px;justify-items:center;margin:26px 0 20px}
.lnd-title{font-size:34px; font-weight:900; letter-spacing:.2px}
.lnd-sub{color:#4b5563; font-size:16px; text-align:center; max-width:760px}

.lnd-cta{display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:8px}
.btn-cta{font-weight:800;border-radius:12px;border:1px solid transparent;padding:10px 14px;cursor:pointer}
.btn-primary{background:linear-gradient(90deg,#6d28d9,#f59e0b,#ec4899);color:#fff}
.btn-ghost{background:#fff;border-color:#e5e7eb}
.btn-ghost:hover{border-color:#6d28d9;color:#6d28d9}

.lnd-section{margin:36px 0 10px}
.lnd-h2{font-size:22px;font-weight:900;margin:0 0 6px}
.lnd-lead{color:#6b7280;margin:0 0 14px}

.lnd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:14px;display:grid;gap:8px}
.card h3{margin:0;font-size:16px;font-weight:900}
.card p{margin:0;color:#4b5563;font-size:14px;line-height:1.35}
.icn{font-size:22px}

.badge{display:inline-flex;align-items:center;gap:6px;background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800}
.demo-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:8px}
.demo-box{background:#fff;border:1px dashed #e5e7eb;border-radius:12px;padding:12px;display:grid;gap:6px}
.demo-title{font-weight:900}
.demo-text{color:#6b7280;font-size:14px;margin:0}
.link-like{border:1px solid #e5e7eb;border-radius:10px;padding:8px 10px;cursor:pointer;background:#fff}
.link-like:hover{border-color:#6d28d9;color:#6d28d9}
`;

export default function Landing() {
  const nav = useNavigate();
  return (
    <div className="lnd-wrap">
      <style>{css}</style>

      {/* HERO */}
      <div className="lnd-hero">
        <div className="badge">🚀 MVP Razabym 2.0</div>
        <h1 className="lnd-title">Benvenuto su Razabym</h1>
        <p className="lnd-sub">
          La piattaforma di baratto urbano e locale. <b>Multi-oggetti</b>,{" "}
          <b>dono</b> e <b>riparazioni</b>: un nuovo modo di dare valore a ciò che
          hai — anche se è da sistemare.
        </p>
        <div className="lnd-cta">
          <button className="btn-cta btn-primary" onClick={() => nav("/bazar")}>
            Entra nel bazar
          </button>
          <button className="btn-cta btn-ghost" onClick={() => nav("/mappa")}>
            Apri la mappa
          </button>
          <button className="btn-cta btn-ghost" onClick={() => nav("/inbox")}>
            Vai all’Inbox
          </button>
        </div>
      </div>

      {/* 4 PILASTRI */}
      <section className="lnd-section">
        <h2 className="lnd-h2">Perché Razabym è diverso</h2>
        <p className="lnd-lead">
          Non è il solito scambio 1↔1: con Razabym le combinazioni sono libere e
          il “valore” nasce dall’incontro degli interessi.
        </p>

        <div className="lnd-grid">
          <div className="card">
            <div className="icn">🧩</div>
            <h3>1) Bazar <i>multi-oggetti</i></h3>
            <p>
              Metti in vetrina tanti oggetti — anche di modico valore — e lascia che
              siano le combinazioni a creare l’accordo. Più oggetti = più incroci possibili.
            </p>
          </div>

          <div className="card">
            <div className="icn">💜</div>
            <h3>2) Interessi → chat → accordo</h3>
            <p>
              Premi <b>Interessa</b> su un oggetto: si sblocca la chat con l’altro bazar.
              Da lì costruite la proposta scegliendo liberamente cosa <i>offrire</i> e cosa <i>chiedere</i>.
            </p>
          </div>

          <div className="card">
            <div className="icn">🛠️</div>
            <h3>3) Dono & riparazioni</h3>
            <p>
              C’è spazio per il <b>dono</b> e per gli oggetti <b>da riparare</b>. Anche ciò che vale poco
              oggi può sbloccare uno scambio più grande domani.
            </p>
          </div>

          <div className="card">
            <div className="icn">🛰️</div>
            <h3>4) Radar interessi</h3>
            <p>
              Vedi a colpo d’occhio interessi <i>inviati</i>, <i>ricevuti</i> e i <b>match</b> reciproci,
              così capisci subito dove vale la pena controproporre.
            </p>
          </div>
        </div>
      </section>

      {/* MINI-DEMO / REMINDER */}
      <section className="lnd-section">
        <h2 className="lnd-h2">Come funziona in 30 secondi</h2>
        <div className="demo-row">
          <div className="demo-box">
            <div className="demo-title">1. Naviga il bazar</div>
            <p className="demo-text">Apri la mappa o la lista, filtra e trova ciò che ti interessa.</p>
          </div>
          <div className="demo-box">
            <div className="demo-title">2. Premi “Interessa”</div>
            <p className="demo-text">Si apre la chat e puoi iniziare a proporre la tua combinazione.</p>
          </div>
          <div className="demo-box">
            <div className="demo-title">3. Controproponi</div>
            <p className="demo-text">Aggiungi/togli oggetti fino all’accordo: nessun 1↔1 obbligato.</p>
          </div>
          <div className="demo-box">
            <div className="demo-title">4. Accetta & scambiatevi</div>
            <p className="demo-text">Confermate, fissate luogo/tempo e lasciate un feedback.</p>
          </div>
        </div>

        <div className="lnd-cta" style={{marginTop: 14}}>
          <div className="link-like" onClick={() => nav("/radar")}>Apri il Radar interessi</div>
          <div className="link-like" onClick={() => nav("/bazar")}>Vai agli oggetti</div>
        </div>
      </section>
    </div>
  );
}

