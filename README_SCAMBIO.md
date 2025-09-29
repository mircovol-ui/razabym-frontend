# 📖 Razabym – Flusso Scambio (MVP)

## 🎯 Obiettivo
Gestire uno scambio one-to-many tra due bazar (*utente A → utente B*), con:
- manifestazione di interesse,
- apertura chat immediata,
- controproposte,
- chiusura (accetta / rifiuta / archivia).

---

## 🚦 Flusso utente

### 1. Manifestazione di interesse
- Utente A (es. `utente1`) clicca **💜 Interessa** su un oggetto del bazar di B (`utente2`).
- Backend crea una nuova **Proposal**:
  ```json
  {
    "from": "utente1",
    "to": "utente2",
    "itemsRequested": ["id_oggetto"],
    "itemsOffered": [],
    "status": "pending"
  }
Se l’oggetto è un dono, la proposta nasce subito come accepted.

2. Navigazione automatica
Dopo la creazione, A viene portato a:

bash
Copia codice
/scambio/:proposalId
3. Visualizzazione ScambioView
Header: mostra ID proposta, da → a, e stato.

Colonne:

Chiedo: l’oggetto che A ha selezionato (es. trenino).

Offro: inizialmente vuoto.

Chat: aperta subito → A può scrivere a B.

4. Inbox
Utente B trova la proposta in Inbox → Ricevute.

Aprendo il dettaglio, vede lo stesso oggetto richiesto da A.

5. Negoziazione
Entrambi possono usare la Chat per discutere.

B può selezionare uno o più oggetti dal bazar di A → invia Controproposta.

A può rispondere con nuove controproposte → ciclo fino ad accordo.

6. Chiusura
Ogni utente può:

Accettare → status accepted

Rifiutare → status rejected

Archiviare → status archived

Dopo accettazione reciproca, lo scambio si considera confermato.

✅ Stato attuale MVP
 Creazione proposta con click Interessa

 Navigazione automatica a /scambio/:id

 Visualizzazione oggetti richiesti/offerti

 Chat sbloccata al primo interesse

 Inbox divisa in Ricevute/Inviate

 Controproposte con selezione oggetti

 Accetta / Rifiuta / Archivia operative

