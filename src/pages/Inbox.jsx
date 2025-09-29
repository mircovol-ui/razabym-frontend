import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Inbox.css";
import { fetchWithAuth } from "../lib/fetchWithAuth";
import { auth } from "../lib/firebase";

const POLLING_INTERVAL = 5000;

function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return d.toLocaleDateString();
}

export default function Inbox() {
  const [convs, setConvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const pollRef = useRef(null);
  const abortRef = useRef(null);

  const fetchConversations = async (signal) => {
    try {
      const me =
        localStorage.getItem("rz_user_email") || auth.currentUser?.email;
      if (!me) throw new Error("Utente non loggato");

      const data = await fetchWithAuth(`/api/conversations`, {
        method: "GET",
        signal,
      });

      const arr = data?.conversations || [];
      const normalized = arr.map((c) => ({
        _id: c._id,
        participants: (c.participants || []).map((p) =>
          typeof p === "string" ? { email: p } : p
        ),
        status: c.status || "open",
        rootItem: c.rootItem || null,
        lastMessage: (c.messages && c.messages[c.messages.length - 1]) || null,
        updatedAt: c.updatedAt || c.updated_at || c.updated || Date.now(),
      }));

      normalized.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

      setConvs(normalized);
      setError(null);
      setLoading(false);
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("Fetch conversations error:", err);
      setError(err.message || "Errore sconosciuto");
      setLoading(false);
    }
  };

  useEffect(() => {
    abortRef.current = new AbortController();
    fetchConversations(abortRef.current.signal);

    pollRef.current = setInterval(() => {
      const ctrl = new AbortController();
      fetchConversations(ctrl.signal);
    }, POLLING_INTERVAL);

    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const onOpenConversation = (convId) => {
    if (!convId) return;
    navigate(`/scambio/${convId}`);
  };

  const renderRootItem = (rootItem) => {
    if (!rootItem)
      return <div className="rz-rootitem empty">Nessun oggetto</div>;
    const title = rootItem.title || rootItem.name || "Oggetto";
    const thumb =
      rootItem.imageUrl || rootItem.thumbnail || rootItem.image || null;
    return (
      <div className="rz-rootitem">
        <div className="rz-thumb">
          {thumb ? (
            <img
              src={thumb}
              alt={title}
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          ) : (
            <div className="rz-thumb-fallback">📦</div>
          )}
        </div>
        <div className="rz-root-meta">
          <div className="rz-root-title">{title}</div>
          {rootItem.location && (
            <div className="rz-root-sub">{rootItem.location}</div>
          )}
        </div>
      </div>
    );
  };

  const renderLastMessage = (lastMessage) => {
    if (!lastMessage) return <div className="rz-last empty">—</div>;
    const text = lastMessage.text || lastMessage.body || "";
    const author =
      typeof lastMessage.from === "object"
        ? lastMessage.from.email
        : lastMessage.from || "Utente";
    const time = formatDate(
      lastMessage.createdAt || lastMessage.ts || lastMessage.created_at
    );
    return (
      <div className="rz-last">
        <div className="rz-last-text">
          {text.length > 80 ? text.slice(0, 77) + "…" : text}
        </div>
        <div className="rz-last-meta">
          <span className="rz-author">{author}</span> ·{" "}
          <span className="rz-time">{time}</span>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="rz-inbox-root">
        <div className="rz-header">Inbox</div>
        <div className="rz-loading">Caricamento conversazioni…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rz-inbox-root">
        <div className="rz-header">Inbox</div>
        <div className="rz-error">
          Errore: {error}
          <button
            className="rz-btn rz-retry"
            onClick={() => {
              setLoading(true);
              abortRef.current = new AbortController();
              fetchConversations(abortRef.current.signal);
            }}
          >
            Riprova
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rz-inbox-root">
      <div className="rz-header">
        Inbox
        <div className="rz-header-right">
          <span className="rz-count">{convs.length} conversazioni</span>
        </div>
      </div>

      {convs.length === 0 ? (
        <div className="rz-empty">
          Non ci sono conversazioni. Prova a cliccare 💜 su un oggetto per
          avviarne una.
        </div>
      ) : (
        <div className="rz-list">
          {convs.map((c) => (
            <button
              key={c._id}
              className={`rz-item-card ${
                c.status === "accepted" ? "accepted" : ""
              } ${c.status === "rejected" ? "rejected" : ""}`}
              onClick={() => onOpenConversation(c._id)}
            >
              <div className="rz-item-left">
                {renderRootItem(c.rootItem)}
                <div className="rz-meta">
                  <div className="rz-title-row">
                    <div className="rz-title">
                      {c.rootItem?.title || "Conversazione"}
                    </div>
                    <div className="rz-status">{c.status}</div>
                  </div>
                  {renderLastMessage(c.lastMessage)}
                </div>
              </div>

              <div className="rz-right">
                <div className="rz-updated">{formatDate(c.updatedAt)}</div>
                <div className="rz-arrow">›</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
