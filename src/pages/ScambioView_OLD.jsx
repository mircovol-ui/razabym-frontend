// src/pages/ScambioView.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import SmartImage from "../components/SmartImage.jsx";
import { pickImage, fallbackImageByStatus } from "../lib/format";
import { authFetch } from "../lib/authFetch";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

/* ======================
   Helpers
====================== */
function readUser() {
  const keys = ["rz_user_email", "rz_current_user", "rz_user_id", "user"];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v && String(v).trim()) return String(v).trim().toLowerCase();
  }
  return "utente1";
}

/* ======================
   CSS locale
====================== */
const pageCSS = `
.scambio-headline{border:2px solid #ec4899;border-radius:12px;padding:12px;margin-bottom:16px;background:#fff0f6;display:flex;align-items:center;gap:12px}
.scambio-headline strong{color:#9d174d}

.scambio-wrap{display:grid;grid-template-columns:1fr 2fr 1fr;gap:12px}
@media(max-width:960px){.scambio-wrap{grid-template-columns:1fr}}

.scambio-col{background:#fff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.scambio-head{padding:10px 12px;font-weight:800;border-bottom:1px solid #f3f4f6;background:#fafafa}
.scambio-body{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}

.msg{padding:8px 10px;border-radius:8px;max-width:70%}
.msg.me{align-self:flex-end;background:#ec4899;color:#fff}
.msg.other{align-self:flex-start;background:#f3f4f6;color:#111}
.msg.sys{align-self:center;font-size:12px;color:#6b7280}

.msg-form{display:flex;gap:6px;padding:10px;border-top:1px solid #e5e7eb}
.msg-form input{flex:1;padding:10px;border:1px solid #e5e7eb;border-radius:8px}
.msg-form button{padding:10px 14px;background:#6d28d9;color:#fff;border:none;border-radius:8px;cursor:pointer}

.items-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;padding:10px}
.item-card{border:2px solid #e5e7eb;border-radius:8px;overflow:hidden;background:#fff;cursor:pointer;transition:transform .12s, border-color .12s}
.item-card:hover{transform:translateY(-2px);border-color:#ec4899}
.item-card.selected{border-color:#10b981;box-shadow:0 0 0 2px #10b98144}
.item-thumb{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;background:#f9fafb}
.item-title{font-size:13px;padding:6px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.confirm-box{margin-top:16px;text-align:center}
.confirm-btn{padding:10px 20px;background:#10b981;color:#fff;border:none;border-radius:10px;cursor:pointer;font-weight:700}
.confirm-btn:disabled{opacity:.6;cursor:not-allowed}
`;

/* ======================
   Componenti
====================== */
function ItemCard({ it, selected, onToggle }) {
  const img = pickImage(it);
  const fallback = fallbackImageByStatus(it.status);
  return (
    <div
      className={`item-card ${selected ? "selected" : ""}`}
      onClick={() => onToggle(it._id)}
    >
      <div className="item-thumb">
        <SmartImage src={img} fallback={fallback} alt={it.title || "oggetto"} />
      </div>
      <div className="item-title">{it.title}</div>
    </div>
  );
}

function MessageList({ messages, me }) {
  return (
    <div className="scambio-body">
      {messages.map((m, i) => {
        if (m.kind === "system") {
          return (
            <div key={i} className="msg sys">
              {m.text}
            </div>
          );
        }
        const mine =
          String(m.from || "").toLowerCase() === String(me).toLowerCase();
        return (
          <div key={i} className={`msg ${mine ? "me" : "other"}`}>
            {m.text}
          </div>
        );
      })}
    </div>
  );
}

/* ======================
   Pagina ScambioView
====================== */
export default function ScambioView() {
  const { id } = useParams();
  const me = readUser();

  const [convo, setConvo] = useState(null);
  const [mine, setMine] = useState([]);
  const [others, setOthers] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const [selMine, setSelMine] = useState([]);
  const [selOthers, setSelOthers] = useState([]);
  const [saving, setSaving] = useState(false);

  // 🔄 Fetch conversazione iniziale + polling
  useEffect(() => {
    let abort = false;

    async function loadConversation() {
      try {
        const js = await authFetch(`${API_BASE}/api/conversations/${id}`);
        if (!abort && js && js.conversation) {
          setConvo(js.conversation);
          setMine(js.allMine || []);
          setOthers(js.allOthers || []);
          setSelMine(js.conversation.itemsOffered || []);
          setSelOthers(js.conversation.itemsRequested || []);
        }
      } catch (e) {
        if (!abort) {
          console.error("Polling error:", e.message);
          // ❌ non azzero più la conversazione
        }
      } finally {
        if (!abort) setLoading(false);
      }
    }

    // iniziale
    setLoading(true);
    loadConversation();

    // polling ogni 3s
    const t = setInterval(loadConversation, 3000);

    return () => {
      abort = true;
      clearInterval(t);
    };
  }, [id]);

  // ✉️ Invio messaggio
  async function sendMessage(e) {
    e.preventDefault();
    if (!msg.trim()) return;
    try {
      // append locale immediato
      const temp = {
        from: me,
        text: msg,
        kind: "user",
        createdAt: new Date().toISOString(),
      };
      setConvo((prev) =>
        prev ? { ...prev, messages: [...prev.messages, temp] } : prev
      );

      // invio al server
      const js = await authFetch(`${API_BASE}/api/conversations/${id}/messages`, {
        method: "POST",
        body: JSON.stringify({ text: msg }),
      });
      if (js && js.conversation) {
        setConvo(js.conversation);
      }
      setMsg("");
    } catch (e) {
      alert("Errore invio messaggio: " + e.message);
    }
  }

  // 💾 Salvataggio selezione
  async function saveSelection() {
    try {
      setSaving(true);
      const js = await authFetch(`${API_BASE}/api/conversations/${id}/items`, {
        method: "PATCH",
        body: JSON.stringify({
          itemsOffered: selMine,
          itemsRequested: selOthers,
        }),
      });
      if (js && js.conversation) {
        setConvo(js.conversation);
      }
      alert("✅ Selezione salvata");
    } catch (e) {
      alert("Errore salvataggio selezione: " + e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div>Caricamento…</div>;
  if (err) return <div style={{ color: "red" }}>Errore: {err}</div>;
  if (!convo) return <div>Nessuna conversazione trovata</div>;

  return (
    <div className="rz-page">
      <style>{pageCSS}</style>

      {/* OGGETTO DI INTERESSE */}
      {convo.rootItem && (
        <div className="scambio-headline">
          <SmartImage
            src={pickImage(convo.rootItem)}
            fallback={fallbackImageByStatus(convo.rootItem.status)}
            alt={convo.rootItem.title}
            style={{ width: "60px", height: "60px", borderRadius: "50%" }}
          />
          <div>
            <div>💜 Oggetto di interesse</div>
            <strong>{convo.rootItem.title}</strong>
          </div>
        </div>
      )}

      <div className="scambio-wrap">
        {/* Colonna: Offro (i miei oggetti) */}
        <div className="scambio-col">
          <div className="scambio-head">Il mio bazar</div>
          <div className="items-grid">
            {mine.map((it) => (
              <ItemCard
                key={it._id}
                it={it}
                selected={selMine.includes(it._id)}
                onToggle={(id) =>
                  setSelMine((prev) =>
                    prev.includes(id)
                      ? prev.filter((x) => x !== id)
                      : [...prev, id]
                  )
                }
              />
            ))}
          </div>
        </div>

        {/* Colonna centrale: Chat */}
        <div className="scambio-col">
          <div className="scambio-head">Chat</div>
          <MessageList messages={convo.messages || []} me={me} />
          <form className="msg-form" onSubmit={sendMessage}>
            <input
              type="text"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Scrivi un messaggio…"
            />
            <button type="submit">Invia</button>
          </form>
        </div>

        {/* Colonna: Chiedo (oggetti dell’altro) */}
        <div className="scambio-col">
          <div className="scambio-head">Bazar dell’altro</div>
          <div className="items-grid">
            {others.map((it) => (
              <ItemCard
                key={it._id}
                it={it}
                selected={selOthers.includes(it._id)}
                onToggle={(id) =>
                  setSelOthers((prev) =>
                    prev.includes(id)
                      ? prev.filter((x) => x !== id)
                      : [...prev, id]
                  )
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Conferma selezione */}
      <div className="confirm-box">
        <button
          className="confirm-btn"
          onClick={saveSelection}
          disabled={saving}
        >
          {saving ? "Salvataggio…" : "✅ Conferma selezione"}
        </button>
      </div>
    </div>
  );
}
