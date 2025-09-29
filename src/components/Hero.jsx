// src/components/Hero.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/hero.css";

export default function Hero() {
  const nav = useNavigate();

  return (
    <section className="rz-hero">
      <div className="rz-hero__bg" />
      <div className="rz-hero__inner">
        <div className="rz-hero__eyebrow">🚀 MVP Razabym 2.0</div>
        <h1 className="rz-hero__title">
          Benvenuto su <span>Razabym</span>
        </h1>
        <p className="rz-hero__lead">
          La piattaforma di baratto urbano e locale — multi-oggetti, dono e
          riparazioni. Trova, proponi e accordati in pochi click.
        </p>

        <div className="rz-hero__ctas">
          <button
            className="rz-btn rz-btn--primary"
            onClick={() => nav("/bazar")}
          >
            Entra nel bazar
          </button>
          <button className="rz-btn rz-btn--ghost" onClick={() => nav("/map")}>
            Apri la mappa
          </button>
          <button
            className="rz-btn rz-btn--ghost"
            onClick={() => nav("/inbox")}
          >
            Vai all'Inbox
          </button>
        </div>

        <div className="rz-hero__features">
          <div className="f">
            1) <b>Bazar multi-oggetti</b>
            <br />
            <small>Più oggetti = più combinazioni.</small>
          </div>
          <div className="f">
            2) <b>Interessi → chat</b>
            <br />
            <small>Un click per aprire la trattativa.</small>
          </div>
          <div className="f">
            3) <b>Dono & Riparazioni</b>
            <br />
            <small>Spazi dedicati per servizi e regali.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
