// src/pages/ProposalDetail.jsx
import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import Toast from "../components/Toast.jsx";
import ItemCard from "../components/ItemCard.jsx";
import {
  getProposalById,
  acceptProposal,
  rejectProposal,
  sendProposalMessage,
} from "../lib/api";

/* ====== helpers utente (coerenti con Bazar/Proposals) ====== */
function readCurrentUser() {
  const keys = ["rz_user_id", "user", "userId", "username", "currentUser"];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v && String(v).trim()) return String(v).trim();
  }
  return "utente1";
}
function normUser(u) {
  return String(u || "").trim().toLowerCase();
}

/* ====== normalizza item (id o popolato) ====== */
function toItemObj(x) {
  if (!x) return null;
  if (typeof x === "string") return { _id: x };
  // già oggetto popolato
  if (x._id || x.id) return x;
  return x;
}

export default function ProposalDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const me = useMemo(() => normUser(readCurrentUser()), []);

  async function load() {
    try {
      const data = await getProposalById(id);
      setP(data);
    } catch (e) {
      console.error(e);
      setToast({ kind: "error", message: "Errore nel caricamento" });
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* ====== Azioni stato ====== */
  async function onAccept() {
    try {
      setBusy(true);
      const updated = await acceptProposal(id, me);
      setP(updated);
      setToast({ message: "Proposta accettata" });
    } catch (e) {
      console.error(e);
      setToast({ kind: "error", message: "Azione non riuscita (accept)" });
    } finally {
      setBusy(false);
    }
  }

  async function onReject() {
    try {
      setBusy(true);
      const updated = await rejectProposal(id, me);
      setP(updated);
      setToast({ message: "Proposta rifiutata" });
    } catch (e) {
      console.error(e);
      setToast({ kind: "error", message: "Azione non riuscita (reject)" });
    } finally {
      setBusy(false);
    }
  }

  /* ====== Chat interna ====== */
  async function onSendMessage(e) {
    e?.preventDefault?.();
    const text = (msg || "").trim();
    if (!text) return;
    try {
      setBusy(true);
      const updated = await sendProposalMessage(id, me, text);
      setP(updated);
      setMsg("");
    } catch (e) {
      console.error(e);
      setToast({ kind: "error", message: "Invio messaggio fallito" });
    } finally {
      setBusy(false);
    }
  }

  if (!p) return <div className="p-4">Carico…</div>;

  const req = (p.itemsRequested || []).map(toItemObj);
  const off = (p.itemsOffered || []).map(toItemObj);
  const messages = Array.isArray(p.messages) ? p.messages : [];

  return (
    <div className="p-4 space-y-6" style={{ maxWidth: 1100, margin: "0 auto" }}>
      {/* Testata */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">Proposta</div>
          <div className="text-gray-600">
            Da: {p.from} → A: {p.to}
          </div>
          <div className="mt-1">
            <Badge status={p.status} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button disabled={busy} onClick={onAccept}>Accetta</Button>
          <Button disabled={busy} variant="danger" onClick={onReject}>Rifiuta</Button>
        </div>
      </div>

      {p.message && (
        <div className="p-3 bg-gray-50 rounded-lg">
          Messaggio: {p.message}
        </div>
      )}

      {/* Offerta iniziale (step 0) */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="font-semibold mb-2">
            Richiesti ({req.length})
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {req.map((it, i) => (
              <ItemCard key={(it && (it._id || it.id)) || i} item={it} />
            ))}
          </div>
        </div>
        <div>
          <div className="font-semibold mb-2">
            Offerti ({off.length})
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {off.map((it, i) => (
              <ItemCard key={(it && (it._id || it.id)) || i} item={it} />
            ))}
          </div>
        </div>
      </div>

      {/* Chat interna */}
      <section className="space-y-3">
        <div className="text-lg font-semibold">Chat</div>
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 12,
            background: "#fff",
          }}
        >
          {messages.length === 0 ? (
            <div className="text-sm text-gray-500">Nessun messaggio.</div>
          ) : (
            <div className="space-y-8">
              {messages.map((m, i) => (
                <div key={i} className="grid gap-2">
                  <div className="text-xs text-gray-500">
                    <b>{m.from}</b> · {new Date(m.createdAt || Date.now()).toLocaleString()}
                  </div>
                  <div
                    style={{
                      display: "inline-block",
                      maxWidth: "100%",
                      background: "#F9FAFB",
                      border: "1px solid #e5e7eb",
                      borderRadius: 10,
                      padding: "8px 10px",
                      fontSize: 14,
                    }}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={onSendMessage} className="mt-4 flex gap-2">
            <input
              type="text"
              placeholder="Scrivi un messaggio…"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              disabled={busy}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                padding: "0 10px",
              }}
            />
            <Button disabled={busy || !msg.trim()} type="submit">
              Invia
            </Button>
          </form>
        </div>
      </section>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
