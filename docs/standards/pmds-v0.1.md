# PMDS v0.1 — Contratto sperimentale

29 dicembre 2026. Stato: sperimentazione autorizzata da Daniele il 29 dicembre 2026 (D05–D09). Non è una ratifica definitiva né una certificazione di conformità.

## 1. Principi e conformità
Una fonte primaria per informazione; Markdown leggibile; identificativi stabili; nessuna duplicazione per la dashboard; interpretazione deterministica; provenienza e riservatezza. Base: identità, fonti, roadmap, decisioni, checkpoint. Strutturato: anche gerarchie, deleghe, dipendenze, priorità e responsabilità. Esteso: anche accettazioni per ambito, autorizzazioni, consolidamenti e relazioni avanzate. I profili descrivono le esigenze, non il grado di qualità. L0 narrativo; L1 adattatore; L2 conforme nativamente ai requisiti applicabili; L3 conformità verificata automaticamente. Non dichiarare L2/L3 prima delle verifiche.

## 2. Fonti e scoperta
Identità, roadmap, decisioni e checkpoint obbligatori come ruoli, non come file distinti. Istruzioni e architettura raccomandate; requisiti, test, cronologia e piani specialistici facoltativi. Dichiarazione nel README (anche indice alternativo configurato):

```markdown
## Standard documentale
| Campo | Valore |
|---|---|
| Identificativo progetto | project-monitor |
| Standard | PMDS |
| Versione standard | 0.1 |
| Lingua | it |

## Fonti ufficiali
| Ruolo | Documento | Namespace |
|---|---|---|
| Stato operativo | [STATUS](STATUS.md) | default |
| Roadmap | [Roadmap](docs/roadmap.md) | default |
| Decisioni | [Decisioni](docs/decisions.md) | default |
```

Ruoli canonici identity/status/roadmap/decisions/instructions/architecture/requirements/tests/interventions/sessions/releases; alias italiani espliciti. Identità implicita nel README dichiarato. Configurazione esterna ammessa per legacy. Acquisire documenti alla stessa revisione; deleghe esplicite tramite Piano di dettaglio: link relativo al documento corrente, anche con ancora univoca. Non seguire link ordinari come fonti. Issue delegate: estensione da validare con PM02; fino ad allora evidenze e dettagli, non unica fonte di stato nativo. Rifiutare cicli, percorsi fuori repository e ancore ambigue. Non acquisire fonti private senza autorizzazione.

## 3. Record e sintassi
UTF-8, Markdown GFM, date ISO 8601. Tabelle con ID, Titolo, Tipo, Stato oppure schede con intestazione ID – titolo e lista immediatamente successiva di metadati. Definizioni soltanto nelle fonti e sezioni dichiarate; una scheda con Tipo è una definizione esplicita, anche se incompleta. Titoli narrativi senza metadati non definiscono record. Ignorare codice recintato, commenti HTML ed esempi in sezioni escluse. Una sola definizione per record. Campi in ordine libero, alias controllati IT/EN, nomi campo senza distinzione maiuscole; ID sensibili alle maiuscole. Campo assente = non fornito; — = non applicabile; Nessuno = esplicitamente assente; Non determinabile = ignoto. Non dedurre valori mancanti.

```markdown
| ID | Titolo | Tipo | Stato | Genitore | Priorità | Dipende da |
|---|---|---|---|---|---|---|
| M01 | Prima versione | milestone | in_progress | — | high | Nessuno |
| A01 | Analisi | task | completed | M01 | high | Nessuno |
| A02 | Implementazione | task | planned | M01 | high | A01 |
```

Tipi: project, milestone, task (anche sottoattività), requirement, decision, risk, blocker, checkpoint, evidence, workstream, session, issue, pull_request. ID e namespace: `[A-Za-z0-9][A-Za-z0-9_.-]*`. Chiave interna project:namespace:ID, namespace default implicito. Riferimento semplice nello stesso namespace; namespace:ID oppure project:namespace:ID. Non rinumerare o riutilizzare ID. Titolo, tipo e stato obbligatori per attività; altri tipi hanno campi secondo funzione. Genitore esplicito quando presente, unico, senza cicli. Responsabilità non equivale a gerarchia.

Campi canonici e alias: ID/id, Titolo/title, Tipo/type, Stato/status, Namespace/namespace, Genitore/parent, Dipende da/depends_on, Priorità/priority, Responsabile/assigned_to, Collaboratori/contributors, Accettazione/acceptance, Autorizzazione/authorization, Distribuzione/delivery, Operatività/operativity, Fase/phase, Categoria/category, Consolida/consolidates, Include/includes, Governato da/governed_by, Soddisfa/satisfies, Sostituisce/supersedes, Evidenza/evidenced_by, Correlato a/related_to, Piano di dettaglio/detail_source, Beneficio/benefit, Rischio di esecuzione/execution_risk, Impegno/effort. Liste di ID separate da virgola. Campi ignoti conservati con diagnostica, non interpretati. Criteri, riserve e note possono essere narrativi.

## 4. Stati indipendenti
Avanzamento: proposed (Proposto), planned (Pianificato), in_progress (In corso), in_review (In verifica), completed (Completato), suspended (Sospeso), cancelled (Annullato), superseded (Superato). Differito: planned o suspended secondo decisione esplicita; non introdurre un sinonimo ambiguo. Unknown è risultato diagnostico, non avanzamento implicito. Operatività: clear (Libero), at_risk (A rischio), blocked (Bloccato), unknown (Non determinabile). Accettazione: not_required, not_submitted, pending, accepted_with_reservations, accepted, rejected, unknown. Autorizzazione: not_required, pending, granted, denied, revoked, unknown. Distribuzione: local, remote_branch, pull_request, integrated, published, unknown. Nessuna transizione automatica tra dimensioni. Accettazione e autorizzazione possono essere scalari o per ambito; ambiti espliciti (documentale, architetturale, tecnico, funzionale, finale; analisi, progettazione, implementazione, test, integrazione, pubblicazione). Se entrambi presenti devono essere coerenti; nessuna autorizzazione implicita. Riserve esplicite. Priorità very_high/high/medium/low/very_low (Molto alta/Alta/Media/Bassa/Molto bassa); mapping locale dichiarato, valore originale conservato; nessuna eredità automatica. Fase observation facoltativa. Beneficio, rischio di esecuzione, impegno, categorie e collaboratori facoltativi.

## 5. Relazioni e condizioni
parent, depends_on, assigned_to, contributes_to, related_to, governed_by, satisfies, evidenced_by, supersedes, consolidates, includes. Consolidamento non è gerarchia; sessione è raggruppamento temporaneo. Dipendenza semplice: tutti i prerequisiti completati prima dell'avvio. Estesa, tabella Prerequisito | Fase interessata | Condizione, condizioni cumulative AND. Completato verifica avanzamento; Accettato verifica accettazione nell'ambito dichiarato; Approvato verifica decisione; Autorizzato verifica autorizzazione nella fase; Integrato/Pubblicato verifica distribuzione. Non applicare Completato a decisione. Condizione narrativa non valutabile resta esplicita e non sblocca automaticamente. Riferimenti interprogetto predisposti, non richiesti nel primo motore. Nessun ciclo bloccante.

## 6. Decisioni, evidenze, checkpoint
Decisioni: ID, titolo, contenuto, stato (proposed/approved/rejected/suspended/revoked/superseded); data e autorità obbligatorie quando ratificate. Sottodecisioni indipendenti; conservare storico, sostituzioni parziali, condizioni e riferimenti. Non inventare date mancanti: dichiarare lacuna e mantenere fuori dalla conformità verificata finché risolta. Evidenze: link Markdown a documenti, issue, PR, commit, run, test, accettazioni, release, deploy. PR/CI/issue chiusa non implicano completamento o accettazione. Registrare fonte, revisione, acquisizione, classificazione documented/observed/inferred/unknown e regola applicata. Checkpoint: data, baseline (tipo, riferimento, revisione se nota), attività correnti, prossimo punto di ripresa, criticità e autorizzazioni pendenti se presenti. Non richiedere SHA autoreferenziale del commit che contiene il checkpoint. Distinguere baseline applicativa, documentale, branch operativo, pubblicata, esportata e live. Snapshot monitor distinto dal checkpoint.

## 7. Riconciliazione e aggregazione
Fonte primaria per campo: roadmap o delega per avanzamento; decisioni/accettazioni nella fonte competente; STATUS per checkpoint; GitHub per fatti Git; evidenza deploy per pubblicazione. Divergenza secondaria: conservare primaria e avviso; conflitto tra primarie: ignoto ed errore. Non prevale automaticamente il documento più recente. Mancanza non equivale a nessuno. Aggregare attività terminali nel perimetro dichiarato, senza doppio conteggio di genitori, consolidamenti o sessioni. Escludere proposte, annullate e superate; includere sospese ancora pianificate; esplicitare trattamento degli accantonamenti e degli ignoti. Indicatore di conteggio non misura sforzo; nessuna percentuale manuale obbligatoria. Non sostituire stato ufficiale milestone con aggregato. Accettazione not_required esclusa dal relativo indicatore.

## 8. Validazione e sicurezza
Info/avviso consentono snapshot con diagnostica; errore/critico impediscono sostituzione dell'ultima fotografia valida. Nessuna fotografia precedente: indisponibile. Separare ultimo tentativo, ultima acquisizione riuscita e ultima fotografia valida; isolamento per progetto. Errori: ID duplicati/invalidi, definizioni duplicate, campi obbligatori mancanti, cicli gerarchici/bloccanti/consolidamento/delega, genitori multipli, riferimenti ambigui, condizioni incompatibili, doppio conteggio, valori obbligatori sconosciuti, accettazioni incompatibili, decisioni ratificate senza data/autorità, ancore ambigue, conflitti tra primarie. Avvisi: riferimenti irrisolti, priorità non mappate, condizioni non interpretabili, evidenze non verificabili, divergenze, fonti facoltative mancanti. Critici: versione non supportata, fonte obbligatoria indisponibile, revisioni incoerenti, accesso o pubblicazione non autorizzati. Non pubblicare dati privati neppure in log/cache pubbliche. Conformità non è permesso di accesso. Nessuna scrittura automatica nei repository monitorati.

## 9. Perimetro sperimentale
Prima implementazione: fonti, record, gerarchie, namespace, dipendenze semplici, decisioni, evidenze, checkpoint, deleghe, diagnostica e recupero. Conservare o segnalare campi avanzati non supportati; non dichiarare conformità piena per casi non implementati. Estensioni successive: condizioni articolate, ambiti, consolidamenti/sessioni, repository privati, ricorrenze. Nessuna pianificazione automatica, telemetria live o gestione hardware nel contratto iniziale. Le regole di questa versione governano la sperimentazione autorizzata; la ratifica definitiva richiede collaudo, tracciabilità SD e catalogo di validazione.

## 10. Chiarimenti operativi per il primo collaudo (PM00, D05–D09)

- Roadmap o piano esplicitamente delegato: fonte primaria dell’avanzamento. STATUS: checkpoint, senza duplicare gli stati. Un esito tecnico riferito non implica accettazione finale.
- Decisioni: aggiungere alias Data/date, Autorità/authority, Contenuto/content. Una decisione storica già registrata come approvata ma senza data puntuale conserva lo stato documentato e l’evidenza; indicare Non determinabile, diagnosticare la lacuna come deroga sperimentale e non attestare L2/L3. Il requisito definitivo di data/autorità resta invariato; nessuna deroga per nuove ratifiche.
- Prima forma nativa PM: sezioni dichiarate Record roadmap e Record decisioni nelle fonti competenti; tabella di checkpoint Campo/Valore nella sezione Checkpoint. La tabella singleton di checkpoint non è una seconda definizione delle attività citate. L’identità, i ruoli e le sezioni sono risolti tramite indice e configurazione esplicita; i link non delegati restano evidenze.
- Per PM00.04 la sezione Record roadmap usa ID, Titolo, Tipo, Stato, Genitore, Dipende da (oltre ai campi facoltativi). Record decisioni usa ID, Titolo, Tipo, Stato, Data, Autorità, Contenuto; testo di approfondimento esterno alla tabella non è una nuova definizione. Namespace default.
- Issue delegate, condizioni articolate, accettazioni per ambito, consolidamenti/sessioni, riferimenti interprogetto e accesso privato non sono richiesti per il primo collaudo. Non attribuire conformità o inferire valori per queste estensioni.
- Se una funzionalità non supportata è indispensabile per interpretare una fonte primaria, non sostituire l’ultima fotografia valida; altrimenti conservare o segnalare l’informazione senza inventarla. PM02 definisce prima dei test i casi applicabili e i codici di diagnostica; PM01 mantiene la tracciabilità normativa prima della ratifica definitiva.
