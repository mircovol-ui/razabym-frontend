# 🔄 Flusso Baratto – Razabym MVP

Questo documento descrive il ciclo completo del baratto su **Razabym**, dalla semplice manifestazione di interesse fino all’accordo finale.

---

## 1️⃣ Interesse (primo passo)

- **Endpoint**: `POST /api/interests`
- Scopo: manifestare curiosità su un oggetto senza vincoli.
- Dati richiesti:
  ```json
  {
    "from": "utente1",
    "to": "utente2",
    "item": "ObjectIdOggetto"
  }
Effetto: l’altro utente vede che qualcuno è interessato.

2️⃣ Proposta (richiesta esplicita di baratto)
Endpoint: POST /api/proposals

Scopo: trasformare l’interesse in un tentativo di scambio.

Dati richiesti:

json
Copia codice
{
  "from": "utente1",
  "to": "utente2",
  "itemsRequested": ["idOggetto1", "idOggetto2"],
  "itemsOffered": [],
  "message": "Ciao, mi interessano questi oggetti."
}
Stato iniziale: pending.

3️⃣ Controproposta (risposta del ricevente)
Endpoint: PATCH /api/proposals/:id/counter

Scopo: il destinatario può rispondere con altri oggetti dal suo bazar.

Dati richiesti:

json
Copia codice
{
  "by": "utente2",
  "itemsOffered": ["idOggettoProposto"],
  "itemsRequested": ["idOggettoDesiderato"],
  "message": "Ti propongo questo in cambio."
}
Ogni controproposta viene salvata dentro counterProposals.

4️⃣ Chat (negoziazione libera)
Endpoint: POST /api/proposals/:id/messages

Scopo: discutere liberamente sull’accordo.

Dati richiesti:

json
Copia codice
{
  "from": "utente1",
  "text": "Ti interessa se ci vediamo domani?"
}
La chat resta vincolata solo ai due partecipanti della proposta.

5️⃣ Esito della proposta
Accetta: PATCH /api/proposals/:id/accept

Stato → accepted

Rifiuta: PATCH /api/proposals/:id/reject

Stato → rejected

Archivia: PATCH /api/proposals/:id/archive

Stato → archived

🧭 Riassunto visivo
👀 Interesse → semplice segnale: “mi piace”.

📩 Proposta → chi ha interesse chiede esplicitamente lo scambio.

🔄 Controproposta → l’altro risponde offrendo alternative.

💬 Chat → i due bazar negoziano liberamente.

✅ Accordo finale → accetta / rifiuta / archivia.

🆕 Vantaggio Razabym
Si parte da un gesto minimo (interesse) e non da uno scambio vincolante.

Supporta one-to-many: un oggetto può essere richiesto in cambio di più altri.

Tutto resta geolocalizzato e face-to-face.

yaml
Copia codice

---

👉 Con questo README hai la mappa completa: ora non devi più chiederti “chi tocca” o “che endpoint usare”.  

## 📊 Diagramma del flusso Razabym

```mermaid
flowchart TD

A[👀 Interesse] -->|Trasforma| B[📩 Proposta]
B -->|Risposta| C[🔄 Controproposta]
C -->|Discussione| D[💬 Chat negoziazione]
D -->|Accordo| E{Esito finale}
E -->|Accetta| F[✅ Scambio concluso]
E -->|Rifiuta| G[❌ Rifiutato]
E -->|Archivia| H[📂 Archiviato]