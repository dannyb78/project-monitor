# Roadmap Project Monitor

Fonte primaria dello stato di avanzamento. Identificativi univoci nel namespace default; le evidenze e le informazioni operative del checkpoint non ridefiniscono i record. Versioni future rappresentano milestone, non release pubblicate.

## Percorsi evolutivi
Il percorso METODO comprende standard storico v0.5, metodo generale, piloti e specifica tecnica. Il percorso software conserva le milestone applicative storiche e future. Le dipendenze trasversali restano esplicite; non equivalgono ad autorizzazioni. Il traguardo METODO richiede esiti dei piloti e ratifica distinta; v0.5 richiede verifica documentale e tecnica del perimetro applicabile. Le milestone software richiedono evidenze di integrazione, collaudo e accettazione secondo il rispettivo mandato. Nessuna percentuale aggregata implicita.

## Record roadmap

| ID | Titolo | Tipo | Stato | Genitore | Dipende da | Responsabile | Priorità | Accettazione | Evidenza |
|---|---|---|---|---|---|---|---|---|---|
| METODO | Metodo generale e standard documentale | milestone | in_progress | — | PM00.02 | PM00 | very_high | pending | [Piano evolutivo](piani/evoluzione-metodo.md) |
| v0.5 | Standard documentale sperimentale (identificativo storico v0.5) | milestone | completed | METODO | v0.4.2 | PM01 | Non determinabile | accepted_with_reservations | [PMDS v0.1](standards/pmds-v0.1.md) |
| PM01.01 | Contratto documentale preliminare | task | completed | v0.5 | PM00.03 | PM01 | Non determinabile | accepted | [Rapporto A–I](piani/pm01.01.md) |
| PM00.04 | Consolidamento sperimentale e documentazione propria | task | completed | v0.5 | PM01.01 | PM00 | Non determinabile | accepted | [Standard locale](standard_documentale.md) |
| PM01.02 | Metodo generale di gestione e standard evolutivo | task | completed | METODO | PM00.04 | PM01 | high | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S01 | Analisi comparativa dei casi di studio | task | completed | PM01.02 | PM00.04 | PM01 | high | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S02 | Fondamenti metodologici | task | completed | PM01.02 | PM01.02.S01 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S03 | Linguaggio comune e consultazione sulle denominazioni | task | completed | PM01.02 | PM01.02.S02 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S04 | Roadmap e proposte di riorganizzazione | task | completed | PM01.02 | PM01.02.S03 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S05 | Metodo operativo e consultazione sui processi | task | completed | PM01.02 | PM01.02.S04 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S06 | Standard documentale evolutivo | task | completed | PM01.02 | PM01.02.S05 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S07 | Modelli di adozione | task | completed | PM01.02 | PM01.02.S06 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S08 | Validazione incrociata finale dei Master | task | completed | PM01.02 | PM01.02.S07 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM01.02.S09 | Consolidamento candidato metodologico | task | completed | PM01.02 | PM01.02.S08 | PM01 | Non determinabile | accepted_with_reservations | [Piano evolutivo](piani/evoluzione-metodo.md) |
| PM00.06 | Applicazione pilota del metodo a Project Monitor | task | completed | METODO | PM01.02.S06 | PM00 | Non determinabile | accepted_with_reservations | [Rapporto conclusivo F](piani/pm00.06-f.md) |
| PM00.07 | Adozione progressiva nei progetti esterni (pilota HA00) | task | completed | METODO | PM00.06 | PM00 | Non determinabile | accepted_with_reservations | [D34](piani/pm00.07-d34.md) |
| PM01.03 | Specifica tecnica versionata PMDS v0.2 | task | completed | METODO | PM01.02.S09 | PM01 | Non determinabile | accepted_with_reservations | [D37](piani/pm01.03-d37.md) |
| PM01.04 | Preparazione export pubblico PMDS v0.2 | task | completed | METODO | PM01.03 | PM01 | Non determinabile | accepted_with_reservations | [D39](piani/pm02.05-d39.md) |
| v0.1-v0.3.1 | Prototipi grafici e roadmap gerarchica | milestone | completed | — | Non determinabile | PM00 | Non determinabile | unknown | [Roadmap precedente](https://github.com/dannyb78/project-monitor/blob/9c6ec1bfecd21ef4bac157dfa16897d55eabfd0d/docs/roadmap.md) |
| v0.4.1 | Sincronizzazione e diagnostica | milestone | completed | — | v0.1-v0.3.1 | PM00 | Non determinabile | unknown | Roadmap storica |
| v0.4.2 | Fondazione multiprogetto | milestone | completed | — | v0.4.1 | PM00 | Non determinabile | unknown | [Architettura v0.4.2](architecture.md) |
| PM00.01 | Istruzioni generali | task | completed | v0.4.2 | Nessuno | PM00 | Non determinabile | accepted | [Registro decisioni](decisions.md) |
| PM00.02 | Consolidamento mandato e roadmap | task | completed | v0.4.2 | PM00.01 | PM00 | Non determinabile | unknown | [Commit documentale](https://github.com/dannyb78/project-monitor/commit/6216f1dcd76a4d8f530d4b1cde8dcdaf820ba006) |
| PM00.03 | Collaudo funzionale preliminare v0.4.2 | task | completed | v0.4.2 | PM00.02 | PM00 | Non determinabile | unknown | [Resoconto del collaudo](https://github.com/dannyb78/project-monitor/commit/9c6ec1bfecd21ef4bac157dfa16897d55eabfd0d) |
| v0.6 | Motore generalizzato e automonitoraggio | milestone | completed | — | PM00.04 | PM02 | Non determinabile | accepted_with_reservations | [Registro decisioni](decisions.md) |
| PM02.01 | Interprete generico e automonitoraggio | task | completed | v0.6 | PM00.04 | PM02 | high | accepted_with_reservations | [Rapporto](piani/pm02.01-d.md) |
| PM00.05 | Collaudo multiprogetto e valutazione sperimentale | task | completed | v0.6 | PM02.01 | PM00 | Non determinabile | accepted_with_reservations | [D12](decisions.md) |
| PM02.02 | Affidabilità e ottimizzazione della sincronizzazione | task | completed | v0.6 | PM02.01 | PM02 | high | accepted_with_reservations | [Rapporto](piani/pm02.02.md) |
| PM02.03 | Associazione esplicita priorità e Issue | task | superseded | v0.6 | PM02.01 | PM02 | medium | not_submitted | [D39: sostituita da PM02.05](piani/pm02.05-d39.md) |
| PM03.01 | Leggibilità diagnostica | task | completed | v0.8 | PM02.01 | PM03 | low | accepted_with_reservations | [Mandato D43](piani/pm03-d43.md) |
| v0.7 | Integrazione Home Assistant | milestone | completed | — | PM00.05 | PM00 | Non determinabile | accepted_with_reservations | [Chiusura D35](piani/pm02.04-d35-closure.md) |
| v0.8 | Audit e panoramica aggregata | milestone | completed | — | v0.6 | PM00 | Non determinabile | accepted_with_reservations | [Rapporto D43](piani/pm03-d43.md) |
| v0.9 | Consolidamento e regressioni | milestone | in_progress | — | v0.8 | PM00 | Non determinabile | not_submitted | — |
| v1.0 | Prima release stabile e riutilizzabile | milestone | planned | — | v0.9 | PM00 | Non determinabile | not_submitted | — |
| PM02.04 | Integrazione pilota Home Assistant | task | completed | v0.7 | PM00.05 | PM02 | high | accepted_with_reservations | [Chiusura D35](piani/pm02.04-d35-closure.md) |
| PM02.04.A | Accessibilità e sicurezza | task | completed | PM02.04 | PM00.05 | PM02 | Non determinabile | accepted_with_reservations | [Accettazione D31](piani/pm02.04-d31.md) |
| PM02.04.B | Compatibilità documentale | task | completed | PM02.04 | PM02.04.A | PM02 | Non determinabile | accepted_with_reservations | [Accettazione D31](piani/pm02.04-d31.md) |
| PM02.04.C | Integrazione minima reversibile | task | completed | PM02.04 | PM02.04.B | PM02 | Non determinabile | accepted_with_reservations | [Accettazione D31](piani/pm02.04-d31.md) |
| PM02.04.D | Collaudo e sincronizzazione | task | completed | PM02.04 | PM02.04.C | PM02 | Non determinabile | accepted_with_reservations | [Accettazione D31](piani/pm02.04-d31.md) |
| PM02.05 | Evoluzione del motore secondo il contratto informativo | task | completed | v0.8 | PM01.04 | PM02 | Non determinabile | accepted_with_reservations | [D41: integrazione e collaudo 6/6](piani/pm02.05-rapporto.md) |
| PM03.02 | Evoluzione delle viste di governo | task | completed | v0.8 | PM02.05 | PM03 | Non determinabile | accepted_with_reservations | [Mandato D43](piani/pm03-d43.md) |
| PM03.03 | Riepilogo immediato dei fronti aperti | task | completed | v0.8 | PM02.04 | PM03 | medium | accepted_with_reservations | [Mandato D43](piani/pm03-d43.md) |
| PM03.04 | Icona progetto, favicon e identità grafica | task | completed | v0.8 | Nessuno | PM03 | low | accepted_with_reservations | [Mandato D43](piani/pm03-d43.md) |
| PM01.05 | Consolidamento teorico del metodo organizzativo | task | completed | METODO | PM01.04 | PM01 | very_high | accepted_with_reservations | [D44](piani/pm01-d44.md) |
| PM01.06 | Allineamento del linguaggio e del contratto PMDS | task | completed | METODO | PM01.05 | PM01 | very_high | accepted_with_reservations | [D44](piani/pm01-d44.md) |
| PM01.07 | Istruzioni trasferibili ai Master e procedura di adozione | task | completed | METODO | PM01.06 | PM01 | very_high | accepted_with_reservations | [D44](piani/pm01-d44.md) |
| PM00.08 | Propagazione e riallineamento documentale dei progetti | task | completed | METODO | PM01.07 | PM00 | very_high | accepted_with_reservations | [D49](piani/pm01.08-d49.md) |
| PM01.08 | Benchmark circoscritto degli standard riconosciuti | task | completed | METODO | PM00.08 | PM01 | very_high | accepted_with_reservations | [D49](piani/pm01.08-d49.md) |
| PM01.09 | Nucleo minimo metodo e standard | task | completed | METODO | PM01.08 | PM01 | very_high | accepted_with_reservations | [D48](piani/pm00-d48.md) |
| PM00.10 | Adozione effettiva dello standard | task | completed | METODO | PM01.09 | PM00 | very_high | accepted_with_reservations | [D51](piani/pm00.10-d51.md) |
| PM00.09 | Validazione sul campo del metodo e della rappresentazione | task | completed | METODO | PM02.06, PM02.08 | PM00 | high | accepted_with_reservations | [D55](piani/pm00.09-d55.md) |
| PM02.07 | Adeguamento del motore allo standard adottato | task | completed | v0.9 | PM00.09, PM02.06 | PM02 | high | accepted_with_reservations | [D59](piani/pm02.07-d59.md) |
| PM00.11 | Sperimentazione reale e miglioramento | task | planned | METODO | PM03.05 | PM00 | high | not_submitted | [D48](piani/pm00-d48.md) |
| PM02.06 | Integrazione privata affidabile e acquisizione Issue/PR | task | completed | v0.9 | PM00.10 | PM02 | high | accepted_with_reservations | [D52](piani/pm02.06-d52.md) |
| PM02.08 | Distribuzione stabile del connettore privato | task | completed | v0.9 | PM02.06 | PM02 | very_high | accepted_with_reservations | [D57](piani/pm02.08-d57.md) |
| PM02.09 | Distribuzione online riservata | task | planned | v0.9 | PM02.07 | PM02 | high | not_submitted | [D58](piani/pm02.09-d58.md) |
| PM03.05 | Dashboard minima coerente con lo standard adottato | task | planned | v0.9 | PM02.09 | PM03 | Non determinabile | not_submitted | [D48](piani/pm00-d48.md) |

## Condizioni e limiti
- Priorità alta di PM02.01 coerente con la priorità dell'automonitoraggio; PM02.02 alta secondo mandato PM00/Daniele; non attribuire livelli alle altre attività senza decisione esplicita. Il caso privato non blocca audit e aggregazione generici.
- PM00.03 è limitato al collaudo preliminare riferito da Daniele; nessuna verifica indipendente dei log CI né test browser dettagliati. Non equivale ad accettazione completa.
- PM01.01 è accettata come preparazione A–I, non come ratifica definitiva del contratto. PM00.04 accettata nel perimetro sperimentale; PM02.01 integrata con riserve non bloccanti. La dipendenza di v0.6 è PM00.04, non la conclusione di v0.5: la certificazione definitiva può avvenire dopo il collaudo PM00.05. PM00.05 completata con riserve: collaudo Pages aggiornato 7/7 positivo secondo Daniele, decisione D12; osservazione ordinaria ancora necessaria. PM02.02 integrata con riserve non bloccanti: causa 403 storica non accertata, riduzione delle richieste verificata solo in simulazione, fallback senza Web Locks non atomico e nessun coordinamento fra dispositivi. PM02.03 sospesa in attesa del contratto evolutivo; PM03.01 resta pianificata.
- Tracciabilità SD, catalogo di validazione e fixture da completare prima dell'accettazione definitiva. Si possono sviluppare in parallelo con il motore.
- Adeguamenti esterni: i Master AC00/HA00 operano in parallelo previa autorizzazione locale; nessuna modifica diretta a repository esterni. Integrazione privata separata.
- Modelli: Instant per coordinamento/documentazione/collaudo; PM02 Instant per blocchi semplici, Medium per sviluppo ordinario, High solo per criticità trasversali documentate.

- Dal 30 dicembre 2026: due percorsi paralleli, metodo generale e strumento di governo. Consultazioni intermedie S03–S05, pilota PM00.06 dopo S06 e adozione progressiva PM00.07; S08 resta validazione finale. Le dipendenze indicano condizioni minime, non autorizzazioni automatiche. D21 autorizzava inizialmente solo PM02.04.A; D31 accetta il risultato tecnico A–D con riserve, senza attestare la sequenza delle autorizzazioni intermedie; PM01.02 è completata e accettata con riserve (D23–D24); PM00.06 completata e accettata con riserve (D28), integrata sperimentalmente (D29); collaudo Pages D29 positivo 8/8 secondo Daniele, PM01.03 autorizzata per sola specifica (D25–D26). Nessun merge del pilota privato, pubblicazione o modifica esterna autorizzati. [Piano evolutivo](piani/evoluzione-metodo.md).

- D33: priorità esclusiva al pilota metodologico HA00 D–F; altri percorsi sospesi o rinviati senza revoca dei mandati. PM02.04 resta tecnicamente accettata, preparazione integrazione sospesa. [Mandato conclusivo](piani/pm00.07-d33.md).

- D34: A–F HA00 accettati con riserve; integrazione documentale privata autorizzata a HA00. PM00.07 resta aperta fino al riscontro; altri percorsi sospesi.

- Riscontro D34: mandato HA00 chiuso con riserve sulla base del rapporto conclusivo; ulteriori adozioni esterne rinviate, non completate. Nessuna ripresa automatica dei percorsi sospesi.

- Chiusura D35 successiva al mandato preparatorio: [PR #4](https://github.com/dannyb78/project-monitor/pull/4) integrata e Pages riuscito in main `9541ce2`; collaudo funzionale riferito positivo, riserve residue accettate. Le indicazioni storiche di sospensione e di assenza di autorizzazione precedente descrivono le fasi anteriori, non lo stato corrente. PM02.03, PM01.03 e PM03 non riattivate. [Rapporto](piani/pm02.04-d35-closure.md).

- D36: PM01.03 ripresa esclusiva. PM03.03 da includere nella prossima versione applicativa pubblicata, anche prima del completamento di PM02.05; PM03.04 accorpare opportunisticamente a future modifiche grafiche, collocazione v0.8 indicativa non vincolante. Nessun mandato implementativo.

- D37: ratifica normativa v0.2 e chiusura PM01.03 con riserve; PM01.04 unico mandato attivo, preparazione export senza pubblicazione. PMDS v0.1 operativo. Nessuna autorizzazione implementativa implicita.

- D39: PM01.04 accettata con riserve; export pubblico soltanto, immutato; PM02.05 unico mandato attivo dopo verifica del consolidamento, con requisiti PM02.03 ricompresi (nessuna ripresa separata). V0.1 operativo, nessuna migrazione o autorizzazione al rilascio applicativo. PM03 resta pianificata; PM03.03 richiesto nella prossima versione applicativa. [Mandato](piani/pm02.05-d39.md).

- Chiusura D41 (31 dicembre 2026): deploy Pages 52933768752 verificato success; Daniele conferma collaudo pubblico 6/6 (apertura, navigazione CV/PM, refresh manuale, grafo/roadmap/Issue, assenza HA pubblico, nessuna regressione evidente). PM02.05 completata e accettata con riserve. Nessuna riesecuzione indipendente del collaudo browser o locale HA; nessuna migrazione reale v0.2 o certificazione integrale. PM03 resta pianificata fino ad autorizzazione del mandato.

- D43 (31 dicembre 2026): mandato unitario PM03.01–04 avviato sul branch `pm03/d43-dashboard-v08`. PR candidata #6 in bozza; integrazione subordinata a regressioni, verifica riservatezza, CI e collaudo funzionale di Daniele. Nessuna migrazione PMDS v0.2. [Checkpoint](piani/pm03-d43.md).

- Consegna D43: PM03.01–04 completate nel perimetro candidato, accettazione definitiva pendente; v0.8 in corso di ratifica. Panoramica globale rinviata. Nessun nuovo mandato implicito.

- Valutazione PM00 del raccordo D43 (31 dicembre 2026): PM03.01–PM03.04 accettabili con riserve dopo integrazione PR #6, CI positiva, deploy Pages verificato e collaudi riferiti da Daniele. v0.8 resta `in_progress`: aggregazione multiprogetto, adozione metodologica e acquisizione Issue/PR private non concluse. [Rapporto](piani/pm03-d43.md).

- D44 (vigente): PM03.01–04 ratificate con riserve. v0.8 sospesa al checkpoint applicativo pubblicato; aggregazione globale non prioritaria. Priorità assoluta rappresentata da `very_high` e precedenza operativa esplicita: PM01.05–07 unico mandato, poi PM00.08 propagazione e riallineamento (milestone storiche comprese, stati e legami da riconciliare), PM00.09 validazione, quindi ripresa applicativa con mandati separati. PM02.06 e PM03.05 pianificate in v0.9, collocazione rivedibile dopo validazione. Instant obbligatorio, nessun cambio modello. Stati storici non alterati senza evidenze. [D44](piani/pm01-d44.md).

- D45 vigente: metodo D44 ratificato con riserve; PR #7 integrata squash `b7e2073cb05ca68ce02ce2905492bed3c762323c`, cinque blob identici al candidato, branch temporaneo eliminato. Prove reali non eseguite, nessuna CI associata alla head. PMDS invariato. PM00.08 avviata; PM00.09 successiva, sviluppo sospeso. [Decisione e adozione](piani/pm00.08-d45.md).

- PM00.08 / HA00 (31 dicembre 2026): [rapporto e valutazione](piani/pm00.08-d45.md) documentano adozione integrata nel master HA `88e47316`, audit RA 7/8/2/1 (superati/parziali/non superati/non eseguiti) e SM 3/4 (superati/parziali), riserve RA08 su facoltà e RA14 non eseguita, nessuna verifica indipendente post-audit. Comportamento di HA00 non sempre coerente con autonomia D42, da verificare separatamente dal contratto documentale. PM00.08 resta `in_progress` per raccordo AC00; l'accettazione finale non è presunta.

- Daniele ratifica l'adozione HA00 D45 con riserve; RA08 aperta, PM00.08 in corso in attesa del raccordo AC00.

- D46: mitigazione RA08 assorbita in PM00.08 (facoltà permanenti e mandati attivi) e PM00.09 (audit mirato). Applicazione HA, AC e PM; nessun nuovo gate generale, nessuna ricostruzione storica artificiale. [D46](piani/pm00.08-d46.md).

- HA00 D46: mitigazione documentale completata, commit HA `b67c3133` verificato in sola lettura, audit riferito 6/7 criteri e RA08 residuo parziale. Valutazione PM00 favorevole con riserva in attesa di ratifica Daniele. PM00.08 non conclusa; blocco HA non riaperto. [D46](piani/pm00.08-d46.md).

- D47: intervento straordinario HA00 nell'ambito PM00.08 per riconciliazione autorizzazioni pregresse e proposta di baseline completa; verifica RA08 successiva. AC da valutare dopo raccordo, nessun intervento straordinario PM. Caso applicativo di integrazione preesistente, non fase ordinaria del metodo né nuovo requisito PMDS. [D47](piani/pm00.08-d47.md).

- PM00.08 / AC00 (31 dicembre 2026): [rapporto acquisito](piani/pm00.08-d45.md), D45 accettata localmente con riserve, PR #218/#220/#221 integrate, main Chords Viewer `2bc44c90`, sei file documentali modificati. Nessun D47 straordinario AC, lacune limitate gestite via D46; HA D47 pendente e validazione PM00/PM00.09 ancora da svolgere. PM00.08 resta in_progress. [D47](piani/pm00.08-d47.md).

## Indirizzo strategico D48 (approvato; pianificazione di dettaglio in attesa di feedback)
Sequenza prevalente per le nuove attività: completamento PM00.08; benchmark circoscritto; nucleo minimo metodo/standard e sintesi operative; adozione effettiva AC/HA/PM; dashboard minima coerente; sperimentazione reale e correzioni. PM00.09 da ricollocare per evitare verifiche applicative approfondite su semantica ancora in valutazione. Nessuna nuova assegnazione PM01/PM02/PM03, migrazione o revoca implicita. [D48](piani/pm00-d48.md).

- D47: caso pilota HA concluso, accettato e RA08 locale chiusa; riserve non bloccanti conservate. Nessun nuovo obbligo metodologico, nessuna replica AC. PM00.08 resta in_progress per verifica interna; D48 in attesa di feedback. [Chiusura](piani/pm00.08-d47.md).

- D49 (01/01/2027): PM00.08 conclusa con riserve; PM01.08 autorizzata, presa in carico da comunicare. PM02 contribuisce B06 entro il mandato; nessuna ripresa applicativa. Le annotazioni precedenti di attesa sono storiche.

- D50: PM01.08 conclusa e accettata con riserve; PM01.09 autorizzata, presa in carico da comunicare. [Mandato](piani/pm01.09-d50.md).

- D51: PM01.09 conclusa con riserve; PM00.10 autorizzata per adozione sperimentale, PM00.09 successiva. [Mandato](piani/pm00.10-d51.md).

- D52: PM00.10 accettata con riserve; sequenza operativa unica PM02.06 → PM00.09 → PM02.07 → PM03.05 → PM00.11. PM02.06 attiva per integrazione privata locale senza modifiche UI; PM00.09 riallineamento dei tre progetti uno alla volta dopo integrazione. [Mandato](piani/pm02.06-d52.md). Nessuna riconciliazione storica anticipata.

- D54: PM02.06 completata e accettata con riserve; PR #10 integrata. PM00.09 pianificata, non attivata. [Rapporto](piani/pm02.06-d53-b.md).

- D55: PM00.09 attiva, blocco A PM; B–E successivi in sequenza. [Mandato](piani/pm00.09-d55.md).

- D55 A: PM02.03 superata come incarico autonomo da D39, requisiti ricompresi in PM02.05 (D41), senza attestazione di supporto universale. v0.9 in_progress per PM02.06 anticipata e conclusa D54; non implica mandato attivo per altri figli. La dipendenza v0.9 da v0.8 resta riferita al traguardo complessivo, non è gate per ogni figlio (D52). PM02.07 segue PM00.09 e PM02.06. v0.5 e v0.6 mantengono gli stati e le accettazioni aggregate documentate: risultati dei figli accettati, ma pronuncia aggregata non dimostrata; v0.5 verifica sperimentale distinta da certificazione. v0.8 resta sospesa D44, candidata pubblicata e cinque figli accettati; chiusura del traguardo non deliberata. [Checkpoint](piani/pm00.09-d55.md).

- D56 A–C (Daniele, 2027-01-01): v0.5, v0.6 e v0.8 completate e accettate con riserve. v0.5 sperimentale, nessuna certificazione PMDS; v0.6 motore sperimentale, PM02.03 superata; v0.8 chiusura del perimetro realizzato, superamento della sospensione D44 limitatamente alla chiusura. Residui di validazione e tracciabilità a PM00.09, interpretazione e associazioni a PM02.07, rappresentazione a PM03.05; panoramica globale rinviata. Limiti storici conservati. Nessun nuovo mandato, modifica applicativa o PMDS; METODO e v0.9 invariati. B–E non avviati. [D55/D56](piani/pm00.09-d55.md).

- D57: PM00.09 sospesa al checkpoint C; PM02.08 autorizzata, presa in carico pendente. Ripresa C dopo accettazione; restante sequenza D52 invariata.


- D57 (2027-01-01): Daniele accetta PM02.08 con limiti dichiarati e autorizza squash e rilascio Windows. PR #12 integrata in f524d019e94c30bf7e9aa71ac3a5d21211d66c0f; branch eliminato, 17/17 blob identici alla head bef740e72c0397b3a5eaa7129806fab82cfa40ea. CI candidate 53206851313 e 53206851325 positive; nessuna CI post-merge rilevata. T01–T09 accettati nel perimetro documentato. Rilascio ancora pendente: pacchetto da revisione Git tramite local/windows/package.ps1, nessuna Release GitHub prescritta esplicitamente dal mandato. Limiti sicurezza e riserve di rappresentazione preservati nel rapporto; raccordo D55 C sospeso fino a chiusura distributiva. D52 e PMDS invariati; nessun nuovo mandato.


- Chiusura D57 (2027-01-01): Daniele trasmette output PowerShell D57 RELEASE: PASS; clone pulito e checkout f524d019e94c30bf7e9aa71ac3a5d21211d66c0f, due generazioni tramite package.ps1 con SHA256 identico AE502742BAEE868C9A37EFDC53BEB5B5A2A70C656DD03ABC342ACAF098B65AC6. Pacchetto ProjectMonitor-D57-Windows.zip generato localmente; nessuna GitHub Release, nessuna verifica indipendente dei byte del file locale. PM02.08 completata e accettata con limiti dichiarati; distribuzione intermedia, non chiusura v0.9. D52 e PMDS invariati. Riserve HA destinate a D55 C, prossimo blocco già autorizzato; ripresa subordinata al completamento della successione PM00. Nessun nuovo mandato.




- D55 A–G (Daniele, 2027-01-01): PM00.09 completata e accettata con riserve; D51 confermato sperimentale, S01–S03 approvate come precisazioni semantiche, 17 requisiti acquisiti nella pianificazione PM02.07/PM03.05 senza attivazione. PR #13 squash b30dd6a03b2a741f69043ff36fb01babaecbf707, head 929735c3, blob identico; CI non applicabili per filtri path. Riserve applicative, universalità non certificata e sostenibilità non misurata conservate. D52 e PMDS invariati; D58 non approvata. Nessun fronte operativo attivo; prossimo mandato PM02.07 da autorizzare. [Piano D55](piani/pm00.09-d55.md).


- D59 (Daniele, 2027-01-01): approvato mandato unitario PM02.07 P01–P06, R02.01–R02.09, T01–T11 e facoltà/esclusioni. Unico fronte D52, presa in carico PM02 pendente. Nessun merge applicativo, distribuzione, modifica PMDS, UI, scrittura esterna o D58. [Mandato](piani/pm02.07-d59.md).


- D59 chiusura (Daniele, 2027-01-02): PM02.07 completata e accettata nel perimetro tecnico verificato con limiti dichiarati (accepted_with_reservations). P01–P06, R02.01–R02.09, T01–T11 positivi; collaudo operativo HA/E06 attestato da Daniele, riserva operativa sciolta, configurazione stabile da adeguare in distribuzione. PR #15 squash 5eb9612940af8ee28ff501cb41d6668e5f14d27d, head 39e83950a26395e48f71fcc56ad4a305aacd6b96, CI 53306185438 e 53306185441 success; 29/29 blob identici, branch eliminato, D60 preservata. Vercel quattro tentativi CANCELED, nessuna pubblicazione. Limiti di rappresentabilità/vigenza, copertura e sicurezza non certificata preservati; UI a PM03.05. Nessuna distribuzione, D58 implementativa o PM03.05 attivata; nessun fronte specialistico attivo. D52 e PMDS invariati. [Checkpoint](https://github.com/dannyb78/project-monitor/blob/39e83950a26395e48f71fcc56ad4a305aacd6b96/docs/piani/pm02.07-d59-checkpoint.md).


- D58 attivazione (Daniele, 2027-01-02): approvato mandato unitario PM02.09 P01–P06, T01–T10, unico fronte D52; presa in carico pendente. Sequenza PM02.09 → PM03.05 → validazione integrata v0.9 → PM00.11. Deployment di collaudo esclusivamente protetti previa verifica sicurezza; nessun merge applicativo, pubblicazione definitiva, privatizzazione, spesa, modifica PMDS, scrittura esterna o attivazione PM03.05. D57 preservata. [Mandato](https://github.com/dannyb78/project-monitor/blob/main/docs/piani/pm02.09-d58.md).
