> **Catalogo di specifiche di prova, non rapporto di test eseguiti.** Il corpus documenta input e oracoli attesi e richiede implementazione/harness per la verifica; v0.1 resta operativo.

# Prove D36 — catalogo, corpus e copertura

Ogni caso `corpus/cases/<ID>.json` è **input sintetico completo** (`documents` e, dove necessario, `events`/`config`). Ogni `corpus/attesi/<ID>.json` definisce un **oracolo proposto**: diagnostica attesa, effetto sulla promozione, annotazione e stato non eseguito. Le istanze non sono output del lettore. `FTxx` e `CAxx` mappano gli obiettivi originari sulle istanze, anche quando richiedono harness applicativo non incluso (e dichiarato).

## Mappa delle 34 regole originarie

| ID | Regola originale | Gravità originale | Caso concreto | Esito profilo iniziale | Nota |
|---|---|---|---|---|---|
| V01 | Identità del progetto mancante | error | `corpus/cases/V01.json` | reject | Identità progetto: rendere esplicito il caso indice mancante |
| V02 | Versione PMDS non supportata | critical | `corpus/cases/V02.json` | reject | Critica invariata |
| V03 | Fonte obbligatoria non acquisibile | critical | `corpus/cases/V03.json` | reject | Critica invariata |
| V04 | Delega documentale circolare | error | `corpus/cases/V04.json` | reject | Errore invariato |
| V05 | Ancora mancante o ambigua | error | `corpus/cases/V05.json` | reject | Includere sezione mancante; ancore v0.1 preservate |
| V06 | Fonte facoltativa non disponibile | warning | `corpus/cases/V06.json` | promote_with_warning | Avviso invariato |
| V07 | Identificativo duplicato nello stesso namespace | error | `corpus/cases/V07.json` | reject | Errore invariato |
| V08 | Identificativo sintatticamente non valido | error | `corpus/cases/V08.json` | reject | Caso ID sintattico esplicito in fixture |
| V09 | Riferimento interno non risolto | warning | `corpus/cases/V09.json` | promote_with_warning | Avviso, errore se indispensabile |
| V10 | Riferimento ambiguo | error | `corpus/cases/V10.json` | reject | Ambiguità strutturale deve essere errore distinto da irrisolto |
| V11 | Campo obbligatorio mancante | error | `corpus/cases/V11.json` | reject | Errore invariato |
| V12 | Campo sconosciuto | info | `corpus/cases/V12.json` | promote | Aggiungere informazione campo sconosciuto preservato |
| V13 | Definizioni multiple dello stesso elemento | error | `corpus/cases/V13.json` | reject | Definizioni multiple, non contributi delegati |
| V14 | Genitore multiplo o incompatibile | error | `corpus/cases/V14.json` | reject | Genitori multipli |
| V15 | Ciclo gerarchico | error | `corpus/cases/V15.json` | reject | Ciclo gerarchico |
| V16 | Dipendenza da sé stesso | error | `corpus/cases/V16.json` | reject | Autoarco N0 |
| V17 | Ciclo di dipendenze bloccanti | error | `corpus/cases/V17.json` | reject | Ciclo N0, E3 non automaticamente bloccante |
| V18 | Condizione incompatibile con il prerequisito | error | `corpus/cases/V18.json` | reject | Esplicitare incompatibilità predicato/tipo |
| V19 | Condizione non interpretabile | warning | `corpus/cases/V19.json` | promote_with_warning | Avviso salvo indispensabilità |
| V20 | Consolidamento circolare | error | `corpus/cases/V20.json` | reject | Consolidamento avanzato E6 rinviato, controllo v0.1 preservato |
| V21 | Sovrapposizione nel perimetro di conteggio | error | `corpus/cases/V21.json` | reject | Conteggio E6 rinviato, controllo v0.1 preservato |
| V22 | Valore obbligatorio non riconosciuto | error | `corpus/cases/V22.json` | reject | Valore obbligatorio invalido |
| V23 | Accettazioni sintetiche e articolate incompatibili | error | `corpus/cases/V23.json` | reject | Conflitto stesso ambito/revisione |
| V24 | Priorità locale non normalizzata | warning | `corpus/cases/V24.json` | promote_with_warning | Avviso invariato |
| V25 | Autorizzazione necessaria non determinabile | warning | `corpus/cases/V25.json` | promote_with_warning | Autorizzazione ignota distinta da condizione ignota |
| V26 | Decisione ratificata senza data o autorità | error | `corpus/cases/V26.json` | reject | Data/autorità obbligatorie; deroga storica solo v0.1 |
| V27 | Riferimento a decisione superata | warning | `corpus/cases/V27.json` | promote_with_warning | Aggiungere avviso decisione superata, distinguere riferimento storico legittimo |
| V28 | Evidenza esterna non verificabile | warning | `corpus/cases/V28.json` | promote_with_warning | Aggiungere avviso evidenza non verificabile |
| V29 | Divergenza tra stato documentato e rilevato | warning | `corpus/cases/V29.json` | promote_with_warning | Aggiungere avviso divergenza documentato/rilevato |
| V30 | Conflitto tra fonti primarie | error | `corpus/cases/V30.json` | reject | Errore invariato |
| V31 | Fonte privata non autorizzata | critical | `corpus/cases/V31.json` | suppress | Critica, nessuna esposizione |
| V32 | Pubblicazione non autorizzata | critical | `corpus/cases/V32.json` | suppress | Esplicitare divulgazione non autorizzata distinta da lettura |
| V33 | Revisione incoerente delle fonti | critical | `corpus/cases/V33.json` | reject | Critica invariata |
| V34 | Collegamento fuori dal perimetro autorizzato | warning | `corpus/cases/V34.json` | promote_with_warning | Distinguere link ordinario da acquisizione vietata; severità da ratificare |

## FT01–FT12 e CA01–CA14

- `FT01` → `B00`: minimal native; source 2 docs in original definition, base here index+three roles.
- `FT02` → `K01`: delegated structured.
- `FT03` → `C05`: extended pronouncements.
- `FT04` → `I01`: namespaces.
- `FT05` → `V21`: consolidated with no double count - deferred E6.
- `FT06` → `V07`: invalid rejection.
- `FT07` → `V29`: documented-vs-observed.
- `FT08` → `S01`: multi-project isolation requires harness.
- `FT09` → `L-LEGACY`: legacy adapter.
- `FT10` → `V31`: restricted access.
- `FT11` → `S01`: last valid snapshot.
- `FT12` → `G06`: Markdown excluding narrative.
- `CA01` → `B00`: native reader requires execution.
- `CA02` → `L-LEGACY`: legacy must stay intact.
- `CA03` → `G01`: determinism.
- `CA04` → `V15`: hierarchy.
- `CA05` → `I01`: namespace.
- `CA06` → `C03`: dependencies.
- `CA07` → `V21`: aggregation E6 advanced deferred; v0.1 retained.
- `CA08` → `V29`: provenance.
- `CA09` → `V11`: stable diagnostics.
- `CA10` → `S01`: fallback.
- `CA11` → `S01`: isolation across projects requires harness.
- `CA12` → `A06`: no AI dependency.
- `CA13` → `A01`: security.
- `CA14` → `CT-ORG-01`: add project by configuration future.

## Condizioni trivalenti

La tabella completa dei nove accoppiamenti AND/OR è in `corpus/attesi/tri_state_truth_table.json`, con unknown esplicito. Il risultato di una condizione non modifica automaticamente stati o autorizzazioni.

## Limite importante

`FT09`/`CA02` rinviano al golden legacy storico documentato in un riferimento storico di confronto escluso dall’export: non sono riprodotti dati legacy operativi. `FT05` e `CA07` sull’aggregazione E6 avanzata non possono certificare il supporto v0.2: il caso concreto è un caso negativo `CAPABILITY_LIMIT`, mentre l’invarianza del percorso v0.1 dovrà essere provata per conto proprio. `FT08`/`CA11` e `CA14` richiedono un harness multiprogetto, non sono validati da un singolo fixture Markdown.


## Integrazione D36 — copertura integrale catalogo C

Sono stati materializzati anche i 0 casi C1–C2 prima mancanti. **Tutti i 74 identificativi C1–C2** dispongono ora di un input JSON e un oracolo separato. Alcuni richiedono harness applicativo o reader v0.2 futuro e non sono stati eseguiti. FT01/CA01 fanno riferimento al caso positivo `B00` invece di un caso di invalidità.
