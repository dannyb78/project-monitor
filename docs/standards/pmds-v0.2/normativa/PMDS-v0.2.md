> **Stato editoriale D37, 30 dicembre 2026.** Il testo normativo PMDS v0.2 e il profilo iniziale sono stati ratificati con D37. PMDS v0.1 resta il solo contratto operativo del lettore attuale; la ratifica non equivale a implementazione o certificazione. Le espressioni «candidato», «non ratificato» e i checkpoint interni riprodotti negli allegati A–B4 descrivono il loro stato **storico di redazione D36**, superato dalla decisione D37 nel perimetro ratificato. B5 prevale sulle appendici A–B4 in caso di divergenza; non sono apportate modifiche ai requisiti normativi. Le sostituzioni di riferimenti identificativi e di esempi non normativi sono elencate nella mappa privata di consegna.

# PMDS v0.2 — specifica normativa ratificata (D37)

**Data:** 30 dicembre 2026. **Stato normativo:** ratificato D37. **Operatività del lettore attuale:** PMDS v0.1 invariato. **Profilo iniziale ratificato:** `markdown-git` v1, tabelle dichiarate.

## Ordine di prevalenza e interpretazione

1. Decisione D36 per il perimetro e i limiti di mandato.
2. Il consolidamento B5, riprodotto integralmente in questo documento, prevale in caso di divergenza sui dettagli delle specifiche preliminari A–B4.
3. L'addendum R3–R4 e le precisazioni metodologiche sono incorporate per esplicita disposizione B5, limitatamente al loro ambito.
4. Le appendici A–B4 mantengono le proposte dettagliate e sono normative soltanto quando compatibili con B5 e D36.
5. PMDS v0.1 e l'adattatore legacy **non vengono reinterpretati retroattivamente**; le capacità E6/E7/E8/E10 rimangono semanticamente previste ma prive di grammatica/esecuzione completa in v0.2 profilo 1.

La specifica non certifica capacità del lettore attuale e non autorizza sviluppi software o migrazioni. I file macchina e il corpus hanno status di proposte verificabili; l'esecuzione applicativa richiede un successivo mandato.

## Livello normativo consolidato B5

# PM01.03.B5 — Consolidamento normativo candidato
30 dicembre 2026. Addendum prevalente su A–B4 per il solo profilo candidato markdown-git/1, PMDS 0.2. Non ratificato. Baseline di analisi [revisione di lavorazione D36 omessa], non riacquisita. Fonti: rapporto PM02 F01–F08 e §§3–9; R2A, R2B, R3–R4. Nessuna modifica GitHub, implementazione o prova.

## 1. Dispatcher e grammatica
Selezione esplicita prima di discovery: v0.1 immutato, v0.2 separato, legacy configurato esplicitamente. Versione/profilo ignoto o dichiarazione multipla bloccante; nessun fallback. UTF-8 valido, BOM iniziale ammesso, CRLF normalizzato per parsing conservando posizione originale. Profilo ristretto, non GFM generale. Titoli ATX di livello 1–6, testo letterale senza markup, trim spazi esterni, confronto case-sensitive senza normalizzazione Unicode; chiusura ATX opzionale secondo GFM. Setext non ammesso per sezioni dichiarate. Titolo univoco nell'intero documento. Tabelle direttamente nella sezione, fino al primo heading successivo (anche sottosezione); eventuali tabelle dopo sottosezione appartengono a questa. Blocchi recintati, citazioni, liste, HTML e code block indentati non sono record. Forme ambigue che impediscono delimitazione certa bloccano. Tabelle con pipe esterne facoltative, riga separatrice obbligatoria, stesso numero di celle. Pipe preceduto da numero dispari di backslash non separa celle; decodifica singola degli escape Markdown; code span con pipe non escaped fuori profilo, errore nella tabella dichiarata. Link semplici ammessi, HTML mai eseguito. Nessuna dipendenza nuova autorizzata. Schede solo v0.1.

Firme B1–B3: famiglia determinata da ruolo/competenza e sezione; sezioni avanzate dedicate. Firma completa unica; firma parziale con almeno una intestazione discriminante della famiglia (ID per roadmap/decisioni; Campo o Valore per checkpoint; per famiglie avanzate una delle intestazioni obbligatorie nella sezione dedicata) è errore. Due firme complete concorrenti sono errore. Tabelle inequivocabilmente estranee ignorate. Alias B2 esatti dopo trim e confronto ASCII case-insensitive; collisioni anche con valori uguali. Per valori tipizzati solo dizionario v0.1 esplicito o token canonici B2/B3; nessun alias inventato. Congelamento dell'inventario alias effettivo in C prima della ratifica.

Percorsi relativi ASCII: segmenti [A-Za-z0-9_.-]+, slash separatore; vietati segmenti vuoti, slash iniziale, percent, backslash, spazi, query e fragment. Risolvere . e .. entro radice; verificare allowlist sul percorso canonico prima di fetch. Non seguire symlink/submodule nel primo profilo. Link ordinari non attivano fetch. Limiti candidati: profondità 16 (indice livello 0), 128 file distinti incluso indice, 2 MiB per file; superamento su fonte indispensabile blocca. Nessun ampliamento accessi. Tutte le fonti Git allo stesso SHA.

## 2. Identità, competenze e valori
Tupla B1, registro unico per tutte le famiglie dotate di ID; punti letterali, slash E1, case-sensitive, nessun decoding. Mapping ID iniettivo per progetto/namespace, conservare originale; riferimenti brevi solo nel namespace corrente. Esterni non autorizzano fetch. Acquisire definizioni, contributi e deleghe separatamente, poi risolvere per chiave/proprietà. Una sola definizione; id/title/type/status non delegabili nel primo profilo. Competenza advancement comprende proprietà roadmap facoltative salvo delega; decision comprende proprietà decisione; checkpoint singleton. Fonte secondaria deve avere competenza e delega esplicita, anche se primaria vuota. Catena ammessa solo da titolare corrente verso fonte dichiarata competente, senza valore concorrente in intermedi; cicli e più destinatari concorrenti errore. Fonte identificata da percorso canonico, namespace, sezione, competenza; provenienza per proprietà. Nessuna precedenza temporale.

Sentinelle: campi obbligatori identitari, enum status, data/autorità obbligatorie e riferimenti obbligatori non ammettono sentinelle. Campi testuali narrativi mantengono testo letterale. Parent e depends_on ammettono none; dimensioni scalari ammettono soltanto enum B2, inclusi unknown/not_required dove previsti; priority ammette unknown senza valore canonico; altri campi tipizzati facoltativi non forniti restano assenti. Non acquisito/non interpretabile sono qualificazioni del lettore. Mapping priorità funzione locale→canonica, non necessariamente iniettiva; scala per fonte/namespace dichiarata, mapping sovrapposti incompatibili errore. Date ISO 8601 calendario valido o timestamp con offset; date senza ora non convertite in mezzanotte; confronti misti solo se ordinamento certo, altrimenti unknown. Conservare tutti i campi B2 inclusi categoria, fase, beneficio, rischio, impegno, responsabile/collaboratori; altri campi v0.1 conservati come extra senza inferenze se non formalizzati in v0.2. N0 non equivale a intera grammatica v0.1.

## 3. E2–E5 ed E9
E2 iniziale: related_to tra task/milestone/decision; governed_by da task/milestone a decision; contributes_to tra task/milestone; supersedes tra record dello stesso tipo con ambito esplicito; consolidates tra task/milestone, senza calcolo aggregato avanzato. Parent e depends_on semplici esclusivamente N0; altri predicati B2 riservati finché tipi e semantica formalizzati. Archi paralleli distinti per ambito/validità/qualificazione; duplicato semantico (stessa tupla completa salvo ID/provenienza) segnalato, non contato due volte. Incompatibilità esplicita non risolta automaticamente. Intervallo validità inclusivo, valutato al tempo di acquisizione dichiarato; precisione incerta produce unknown. Potential/excluded/inferred non entrano in gerarchia o prerequisiti; inferred conserva regola non eseguibile. Nessuna chiusura transitiva o simmetrica; nessun calcolo residuo da copertura testuale.

E3: passaggi B3; completed e approved solo su tipi definiti, accepted/authorized/verified/integrated/published solo task/milestone con pronuncia E4 di ambito e revisione esatti; manual con nota, sempre unknown senza attestazione strutturata; event_confirmed riservato. Scope/revision obbligatori per predicati qualificati, assenti per completed/approved. Gruppi non vuoti, duplicati semantici invalidi. OR di AND trivalente B3; false solo con fatto competente contrario, inconclusive non prova passed; assenza condizioni distinta da true. N0 start AND E3 start. Nessuna transizione o autorizzazione implicita; ciclo E3 non prova deadlock.

E4: chiave oggetto/dimensione/ambito/revisione, oggetto task/milestone/decision; ambito esatto identifica criterio/facoltà. Esiti e campi B3, evidenza verifica e riserve obbligatorie nei casi previsti. Sostituzione stessa chiave, revoca riferisce grant, cicli invalidi; revoca trasversale rinviata. Conflitto concorrente: valore effettivo unknown e diagnostica; nessuna scelta per data. Scalare non convertito in pronuncia; confronto solo con ambito/revisione esplicitamente coincidenti, divergenza segnalata. Accettazione con riserve non soddisfa accepted E3; aggregato legacy invariato. Qualificazioni avanzate campione/ambiente/copertura non generalizzabili, scadenze narrative unknown. Autorità dichiarata non prova autenticità o accesso.

E5: git:owner/repository@SHA con 40 caratteri hex, digest minuscolo canonico, grafia originale conservata; grammatica distinta da ID PMDS. Revisione locale unica per oggetto e valore esatto, evidenza obbligatoria; niente ordinamento lessicografico. Distinguere dichiarato/acquisito/verificato. Configurazioni composte e equivalenza merge/deploy rinviate; live distinto da Git. E4 usa revisione locale riferita allo stesso oggetto oppure Git immutabile.

E9: GitHub owner/repo ASCII, risoluzione case-insensitive, originale preservato; numero decimale positivo senza zeri iniziali, massimo 9007199254740991 (intero JS sicuro, proposta). Ambito omesso distinto da valore esplicito, cella vuota = omesso. Unicità B3. Rinomina/trasferimento solo mapping esplicito o identità provider osservata. Associazione, osservazione e priorità diretta separate; niente task fittizi, aggregazione priorità, interpretazione label o fetch aggiuntivo. PR distinta solo con evidenza provider sufficiente, 404 ambiguo, non acquisito non inesistente. PM02.03 sospesa.

## 4. Manifesto, validazione e sicurezza
Manifesto lettore JSON statico versionato: contractVersion, profileId, profileVersion, readerId, readerVersion, capabilities[] con capabilityId, support (supported/partial/unsupported/not_evaluated), coverage {included[],excluded[]}, verificationReference, acquisitionScope, access/use/disclosure. Coverage riferita a firme/predicati/fixture identificabili; supported solo dopo prova pertinente. Dichiarazione progetto distinta: ambito macchina tramite tupla fonte canonica/namespace/sezione/competenza oppure project; booleani true/false esatti. Sovrapposizioni incompatibili errore, nessuna precedenza implicita. N0 implicito non rende tutti i campi obbligatori. Manifesto non ACL.

Integrare integralmente R3–R4 §3 nel catalogo B4: SECTION_MISSING, REFERENCE_AMBIGUOUS, FIELD_UNKNOWN, CONDITION_TYPE_INVALID, AUTHORIZATION_UNKNOWN, DECISION_SUPERSEDED_REFERENCE, EVIDENCE_UNVERIFIABLE, DOCUMENTED_OBSERVED_DIVERGENCE, DISCLOSURE_UNAUTHORIZED, LINK_OUT_OF_SCOPE, oltre ai riusi RECORD_INVALID/SECTION_AMBIGUOUS. Severità come R3–R4; campo sconosciuto indispensabile blocca per CAPABILITY_LIMIT, non per semplice presenza. Errori strutturali non declassabili. Codici legacy invariati. Ogni diagnostica: versione catalogo, categoria, severità, fonte/revisione/posizione, ambito, conseguenza, rimedio; redazione sicura prima dell'esposizione.

Snapshot acquisito, interpretato, autorizzato distinti. Promozione atomica intero progetto solo dopo validazione; nessun merge vecchio/nuovo. Fonte necessaria indisponibile o capacità indispensabile non supportata blocca; unknown ammesso non blocca automaticamente. Ultima fotografia valida solo se ancora autorizzata; cache key contratto/profilo/lettore/configurazione/progetto. Tempi distinti tentativo, acquisizione, fotografia valida e liste provider. Nessuna transazione globale. Policy esterna prima di acquisizione e esposizione, anche log/cache/link/aggregati; revoca/incertezza oscurano perimetro, anche scheda nascosta al ritorno e rete interrotta. No token o storage persistente privato nel browser; nessuna promessa di revoca retroattiva di copie pubblicate. E10 non certificato. Proiezione separata da modello, niente unknown=0.

## 5. Recepimento R3–R4 e perimetro
Le quattro precisazioni MET-32, ORG-20, ORG-25, ORG-28 di R3–R4 §1 sono adottate testualmente come addendum candidato al manuale S09. Le 16 disposizioni SD e 12 V di R3–R4 §§2–3 sono normative per il candidato nei limiti qui specificati; quelle relative a prove/architettura restano criteri di verifica, non esiti. Sette rinvii §4 mantenuti; schede e controlli legacy non dismessi. N0/E1 formalizzati, E2 limitato, E3 per predicati definiti, E4/E5 parziali, E9 associazione/priorità; E6/E7/E8/E10 principi e rinvii. Nessuna certificazione. Le matrici originali non sono riclassificate automaticamente. CT-ORG-01 incluso in C2: un progetto, due linee, tre versioni autonome, copertura lettore distinta dall'avanzamento; nessuna media arbitraria.

## 6. Raccordo PM02 e residui
F01 dispatcher §1; F02 manifesto §4; F03 identità §2; F04 conservazione §§2–4; F05 atomicità §4; F06 sicurezza §4; F07 Issue §3; F08 fixture da C. Tutti i gruppi di prova PM02 §8 e B1–B4 restano obbligatori per la specifica C. Scelte autonome candidate: grammatica ristretta, limiti, registro unico, catene di delega, sentinelle, predicati, intervalli inclusivi, limite Issue, manifesto JSON, rinvii. Residui prima di ratifica: inventario alias e firme macchina definitivo, esempi negativi parser, schema manifesto e ambiti macchina esatti, verifica copertura per campo e diagnostica, fixture con attesi, controllo riservatezza. Non attestare chiusura integrale delle riserve finché C e PM00 non completati. Disallineamento HA segnalato nel rapporto PM02 è storico e da verificare con PM00, non assunto attuale. Nessuna nuova autorizzazione operativa.

Prossimo: C1–C2, GPT-6.2 Sol Instant, escalation solo previa autorizzazione se conflitti sostanziali non risolvibili per blocchi. D consegna a PM00 per ratifica.

---

## Appendice: A – Perimetro e capacità

# PM01.03.A — Perimetro minimo Markdown/Git, capacità e compatibilità

**Data:** 30 dicembre 2026  
**Stato:** proposta tecnica circoscritta, non ratificata  
**Mandato:** PM01.03, autorizzato con D26  
**Baseline verificata:** `repository originario della baseline`, `main` `[revisione di lavorazione D36 omessa]`  
**Modello consigliato:** GPT-6 Instant; Medium soltanto previa richiesta motivata se la frammentazione non basta.

## A.1 — Fonti normative e vincoli

1. `docs/piani/pm01.03.md` (D26): blocchi A–D, consultazione di PM02, nessuna implementazione/migrazione/pubblicazione/riattivazione PM02.03.
2. `docs/decisions.md`, D23–D27: PM01.02 accettato con riserve; candidato S09 e R08-01–18 ammessi alla sperimentazione; PM00.06 solo A–B in lettura; PMDS v0.1 vigente.
3. `docs/standards/pmds-v0.1.md`: contratto sperimentale attivo, sintassi GFM e semantica da preservare; le estensioni non sono implicitamente supportate.
4. Pacchetto S09: `07_Precisazioni_integrative.md` (R08-01–18), `08_Profilo_e_criteri_di_prova.md`, `05_PM01_S06_PMDS_v0.2_candidato.md`.
5. `docs/piani/pm02.01-d.md` e architettura: interprete v0.1 sperimentale e legacy il progetto legacy di riferimento; condizioni articolate, pronunce complesse e acquisizione privata non certificate.

Si distinguono **metodo generale**, **contratto semantico PMDS v0.2**, **profilo di scambio Markdown/Git**, **capacità di un lettore concreto**. La conformità documentale non è autorizzazione alla lettura o alla pubblicazione.

## A.2 — Regole del profilo minimo

Il **nucleo N0** è una *proiezione di compatibilità* della grammatica PMDS v0.1, non una ridenominazione della stessa. Un documento dichiarato `Versione standard | 0.1` resta valutato secondo v0.1. Un documento v0.2 deve usare una dichiarazione e un profilo distinti, da formalizzare in B; un lettore v0.1 non deve tentare di interpretarlo come v0.1. Non si aggiungono colonne/sezioni v0.2 al dominio grammaticale di v0.1 senza regola specifica e versionata.

Un progetto minimale deve poter rendere determinabili, eventualmente in un unico documento, i seguenti ruoli:

| Capacità N0 | Significato | Regole minime | Limiti |
|---|---|---|---|
| `N0.IDENTITY` | Identità di progetto, versione standard/profilo, fonti competenti | Identificatore stabile; indice dei ruoli; fonte per ambito | Non dedurre la fonte primaria dal documento più recente |
| `N0.SOURCES` | Riferimenti a fonti e deleghe esplicite | Percorsi e ancore esplicite entro il perimetro autorizzato; revisione acquisita | Link ordinario non è delega |
| `N0.ELEMENTS` | Task e milestone | ID, titolo, tipo, stato originale; record delimitati; campi applicabili | Nessuna task artificiale per una Issue |
| `N0.HIERARCHY` | Padre primario | Padre esplicito, univoco, senza cicli | Prefisso/punteggiatura non definiscono gerarchia |
| `N0.DEPENDENCIES` | Dipendenze semplici v0.1 | Lista referenziata, prerequisiti cumulativi e significato v0.1 | Non sbloccare sulla sola chiusura Issue o PR |
| `N0.RESPONSIBILITY` | Responsabile/ruolo | Fonte competente e ambito della responsabilità | Una chat non è un ruolo o un'autorizzazione |
| `N0.PRIORITY` | Priorità documentata | Preservare scala e valore originario; mapping esplicito se univoco | Rischio, urgenza, differimento e priorità sono distinti |
| `N0.DECISIONS` | Decisioni attribuibili | ID, stato, contenuto, data/autorità quando ratificate | Nessuna autorizzazione implicita |
| `N0.CHECKPOINT` | Ultimo punto di ripresa | Momento, baseline, risultati e prossimo passaggio | Non ridefinire stati in STATUS |
| `N0.EVIDENCE` | Link e riscontri | Provenienza, revisione e limite verificabile | PR/test/deploy non equivalgono ad accettazione |

I campi non applicabili non devono essere compilati artificialmente. La fonte può condensare più funzioni. Non si impongono documenti separati, percentuali o nuove pratiche operative per il solo monitor.

## A.3 — Capacità progressive da dichiarare

Le seguenti sono **famiglie candidate**, non sintassi né funzionalità già implementate. Ogni capacità avanzata sarà formalizzata in B con campi, cardinalità, regole di validità e classificazione degli errori. Nessuna è obbligatoria per tutti i progetti.

| ID | Capacità | Problema concreto | Profilo minimo |
|---|---|---|---|
| `E1.QUALIFIED_IDS` | Namespace annidati codificati senza collisioni | P03/M01 omonimi; ID legacy con punti | Non richiesta se ID locali univoci nel namespace v0.1 |
| `E2.RELATIONS` | Legami qualificati da ambito, origine, validità, copertura | Decisioni trasversali, sostituzioni parziali, PR assorbite | Legami semplici v0.1 restano validi |
| `E3.CONDITIONS` | Condizioni per passaggio, logiche AND/OR e indeterminazione | Permesso di pubblicare distinto da implementazione conclusa | Dipendenze cumulative semplici |
| `E4.PRONOUNCEMENTS` | Più verifiche, accettazioni e autorizzazioni per revisione e criterio | Test tecnico positivo, funzionale pendente | Stato legacy preservato, senza pronunce inventate |
| `E5.REVISIONS` | Oggetti e componenti con revisioni indipendenti/configurazioni | Software + repertorio; modello + variante + istanza | Riferimenti versionati come evidenza |
| `E6.AGGREGATION` | Raggruppamenti/consolidamenti e misure qualificate | unità originarie e gruppi di consolidamento; lavoro condiviso | Gerarchia primaria e conteggi v0.1 |
| `E7.RECURRENCE` | Obblighi ricorrenti e singole occorrenze | Verifiche periodiche; riscontro non trasferibile | Nota/attività se rilevante |
| `E8.EXCEPTIONS` | Rischi, riserve, trasferimento/presa in carico/adempimento | Obbligo residuo dopo consegna | Evidenze e note accessibili |
| `E9.ISSUE_LINKS` | Associazione attività–Issue, distinta da evidenza e fonte delegata; priorità documentale Issue diretta | Backlog senza task corrispondente; molti-a-molti | Issue come riferimento, senza inferenza |
| `E10.MULTISOURCE` | Fonti/revisioni/tempi eterogenei, copertura e permessi | Repository privati; fogli/documenti; snapshot precedenti | Solo perimetro autorizzato Git pubblico nel lettore attuale |

In particolare `E9.ISSUE_LINKS` definisce una **capacità contrattuale proposta** e non riapre PM02.03; il profilo fogli/documenti resta separato, non richiede integrazione Drive e non viene specificato in A.

## A.4 — Manifesto di capacità e ambito

Si propone un *manifesto di compatibilità* per ogni lettore/profilo; è una specifica di metadati, non una nuova tabella obbligatoria nei progetti. Per capacità:

- `unsupported`: il lettore non interpreta né valuta il significato; conserva il riferimento o segnala limite quando possibile;
- `partial`: interpreta un sottoinsieme dichiarato, indicando precisamente quali forme e regole mancano;
- `supported`: implementazione verificata per una versione di profilo e un perimetro di fixture dichiarati;
- `not_evaluated`: la capacità non è stata verificata (diverso da `supported`).

Il manifesto deve comprendere `contractVersion`, `profileId/profileVersion`, `readerId/readerVersion`, `capabilityId`, `coverage`, `verificationReference`, `acquisitionScope`, e vincoli di `access/use/disclosure`. Nomi di campo ancora **proposti**, da congelare in B. La fonte può avere un contratto semanticamente valido anche se il lettore non la acquisisce; il lettore può acquisire una proiezione N0 senza dichiarare supporto pieno per v0.2.

Regola fail-closed: una capacità non supportata o parziale, **indispensabile a determinare un valore nel perimetro della fotografia**, non deve essere interpretata come soddisfatta e impedisce l'aggiornamento della fotografia di quel perimetro, secondo le classi diagnostiche da definire in B. Una capacità facoltativa non acquisita genera avviso e copertura parziale, senza falsare gli altri valori. Ultima fotografia valida preservabile **solo** se l'accesso, l'uso e la divulgazione al destinatario sono tuttora consentiti; una revoca impedisce l'esposizione anche del dato precedentemente acquisito.

## A.5 — Compatibilità, versioning e transizione

1. **v0.1 immutabile.** Conservarne ID, significato dei valori, sezioni `Record roadmap` e `Record decisioni`, tabella `Checkpoint`, alias, regole di evidenza, delega e validazione. Non sostituire l'interprete o l'adattatore CV senza confronto positivo.
2. **Discriminazione esplicita.** Contratto, versione di profilo e capacità del lettore vanno riconosciuti prima dell'interpretazione; una versione sconosciuta non viene letta con fallback silenzioso a v0.1.
3. **Proiezione N0.** Un profilo v0.2 può offrire una proiezione limitata dichiarata, mantenendo identificatori, tipi, valori originali, fonti e revisione. Proiezione ≠ certificazione dell'intero contratto.
4. **Semantica invariata.** `completed` legacy non diventa `accepted`; una Issue chiusa non diventa task completata; un campione verificato non diventa intera popolazione accettata; `not acquired` non diventa assenza di oggetti.
5. **Identità storiche.** Non spezzare un namespace v0.1 con punti in segmenti annidati e non rinumerare ID; riservare codifica qualificata ai nuovi riferimenti. Nessun doppio conteggio di aggregati e unità originarie.
6. **Test prima della sostituzione.** Confrontare interprete v0.1 e proiezione del candidato per il perimetro comune; separatamente confrontare CV legacy e nuovo profilo. Le differenze devono essere classificate, non normalizzate automaticamente.
7. **Fonti coerenti e limiti.** Markdown letto da Git alla stessa revisione per il perimetro di un commit; liste Issue/PR non atomiche e con freschezza distinta. Per fonti eterogenee, mantenere riferimenti e tempi per ciascuna, senza fingere transazioni comuni.
8. **Nessuna migrazione implicita.** Adozione locale, implementazione, pubblicazione e ampliamento degli accessi richiedono mandati separati.

## A.6 — Domande di fattibilità per PM02 (consultazione da eseguire nel blocco D)

| ID | Quesito tecnico | Risposta attesa |
|---|---|---|
| `F-01` | Il discriminante versione/profilo può inserirsi prima dell'interprete senza alterare la via v0.1? | Moduli/punti di integrazione e rischi |
| `F-02` | Il manifesto per capacità può essere statico, verificabile e per progetto/lettore? | Struttura minima e granulosità |
| `F-03` | Quali regole rendono robusti namespace annidati ed escaping preservando v0.1? | Scelte di codifica, collisioni, casi limite |
| `F-04` | È possibile conservare valori/relazioni non supportati senza interpretarli e impedire inferenze? | Confini parser/modello/diagnostica |
| `F-05` | Si può isolare una fotografia parziale affidabile e preservare la precedente se una condizione necessaria è ignota? | Unità di atomicità e errori |
| `F-06` | Come distinguere permesso d'acquisizione/uso/divulgazione e gestire revoca su cache, log, snapshot? | Limiti del portale pubblico, vincoli sicurezza |
| `F-07` | Come introdurre priorità documentale diretta delle Issue senza task fittizie né riaprire PM02.03? | Soluzione di modello e dipendenze operative |
| `F-08` | Quale set minimo di fixture permette un confronto v0.1 e CV legacy con il candidato? | Test selettivi, risultato e copertura |

Non si chiede a PM02 di implementare o ratificare; PM01 mantiene la semantica e PM00 l'autorità. La consultazione può avvenire quando la grammatica B fornisce sufficienti scelte verificabili.

## A.7 — Decisioni ancora aperte e prossimo blocco

**Proposte in A:** N0 con dieci capacità essenziali, E1–E10 progressive; manifesto per capacità distinto dalla dichiarazione del progetto; proiezione esplicita del perimetro condiviso; gestione prudente delle capacità non supportate e della revoca.

**Da definire in B:** grammatica GFM versionata, sezioni e delimitatori, identificativi ed escaping, cardinalità/campi e tipi, serializzazione delle relazioni qualificate, AND/OR e valori ignoti, severità e comportamento su errori, mapping legacy/locale e manifesti. Nessuna scelta di sintassi avanzata è approvata in A.

**Da definire in C:** fixture eseguibili e risultati attesi, regressione v0.1 e legacy CV, criteri di compatibilità/accettazione, sicurezza e copertura.

**Da svolgere in D:** consultazione formale PM02, rilievi, consegna a PM00 per ratifica del solo perimetro tecnico. La riserva sulla tracciabilità integrale MET/ORG/SD e sui testi S01–S02 resta separata e non è occultata dalla presente specifica.

**Stato:** blocco A predisposto in sola lettura. Nessuna modifica GitHub o ai progetti monitorati. Le proposte non sono contratto ratificato e non certificano capacità del lettore.


---

## Appendice: B1 – Grammatica, identità, fonti

# PM01.03.B1 — Grammatica, identità e confini delle fonti
30 dicembre 2026 — candidato non ratificato. Riferimento: baseline verificata in A `[revisione di lavorazione D36 omessa]` (non riverificata in B1). D26; A; S06; S09 R08-02/12/13/15. Nessuna modifica al repository.

## B1.1 — Discriminazione del formato
Proposta: UTF-8, Markdown GFM; lettura strutturale delle tabelle, non ricerca globale di righe mediante espressioni regolari. Il profilo iniziale v0.2 usa tabelle dichiarate; le schede v0.1 restano valide nel percorso v0.1, ma la loro eventuale inclusione nel profilo v0.2 è da valutare con PM02. Nessun front matter obbligatorio. Un indice esplicito, configurabile, contiene una sola dichiarazione:

```markdown
## Standard documentale
| Campo | Valore |
|---|---|
| Identificativo progetto | esempio |
| Standard | PMDS |
| Versione standard | 0.2 |
| Profilo di scambio | markdown-git |
| Versione profilo | 1 |
| Lingua | it |
```

La coppia profilo/versione è indipendente dalla versione del contratto. `1` è una proposta di versione iniziale, non un rilascio. Identità e versione non possono essere ridefinite da fonti secondarie. La versione 0.1 segue il percorso esistente; una versione sconosciuta o dichiarazione ambigua non attiva fallback. L'indice esterno legacy è una configurazione esplicita, non un'attestazione di conformità nativa.

## B1.2 — Identità ed escaping (N0/E1)
N0 conserva `[A-Za-z0-9][A-Za-z0-9_.-]*` per progetto, namespace e ID. Sensibilità alle maiuscole, nessuna normalizzazione o rinumerazione. Chiave logica come tupla (progetto, lista segmenti namespace, ID); default è un segmento letterale `default`. E1 consente segmenti namespace separati da `/`, ciascuno con la stessa grammatica N0. I punti sono sempre letterali. `:` separa componenti della chiave, non è ammesso nei segmenti o ID. La sintassi riserva `/` e `:`; non introduce escape percentuali, backslash o decodifica URL nelle chiavi. Se un ID locale contiene caratteri non ammessi, mapping esplicito iniettivo a un ID conforme, conservando l'originale; nessuna conversione automatica. L'escaping Markdown è un livello distinto: si valida il valore testuale della cella dopo il parsing GFM, non si decodifica nuovamente. Le chiavi non sono URL.

Riferimenti: `A01` nello stesso namespace e progetto; `area:A01` nello stesso progetto; `esempio:area/sub:A01` completamente qualificato. Un namespace annidato non eredita riferimenti dal padre. Riferimenti esterni non acquisiti rimangono tali. Un ID v0.1 `area.sub` non coincide con `area/sub`. Nessun segmento vuoto, spazio interno, slash finale o doppio separatore. E1 non modifica l'identità di un record v0.1.

| Esempio | Esito atteso |
|---|---|
| esempio:default:PM01.03 | valido N0 |
| esempio:area.sub:M01 | valido N0, segmento unico |
| esempio:area/sub:M01 | valido E1, due segmenti distinti |
| esempio:area//sub:M01 | invalido |
| esempio:area:%4D01 | invalido, non decodificare |
| esempio:area:m01 e esempio:area:M01 | distinti |

## B1.3 — Indice delle fonti e delimitazione
Proposta di indice v0.2 (nomi canonici inglesi; alias IT da congelare in B2). Ogni riga dichiara una fonte per ruolo, namespace, sezione e insieme di proprietà competenti. Non si impone un file per ruolo.

```markdown
## Fonti ufficiali
| Ruolo | Documento | Namespace | Sezione | Competenza |
|---|---|---|---|---|
| roadmap | [Roadmap](docs/roadmap.md) | default | Record roadmap | advancement |
| decisions | [Decisioni](docs/decisions.md) | default | Record decisioni | decision |
| status | [Stato](STATUS.md) | default | Checkpoint | checkpoint |
```

Identità implicita nell'indice. Le competenze canoniche e deleghe per proprietà saranno definite in B2. Sezione = testo esatto del titolo GFM di primo livello applicabile, non slug GitHub; deve identificare un solo titolo nel documento (a qualsiasi livello). La sezione termina al prossimo titolo di livello uguale o superiore. Solo tabelle direttamente contenute nella sezione dichiarata, non in sottosezioni, blocchi citazione, liste, codice, HTML o esempi. Più tabelle conformi nella stessa sezione sono tutte lette, anche separate da righe vuote; nessuna deduzione da ordine o vicinanza. Una tabella con intestazioni di record riservate ma incompleta genera diagnostica, non viene ignorata. Le tabelle estranee non sono record. In B2 si definiranno firme delle intestazioni per ogni famiglia; esempi con tali firme vanno fuori dalla sezione dichiarata o in codice recintato. Un checkpoint singleton non definisce attività.

Il percorso è relativo al documento indice (o delegante); solo link Markdown a file interni, senza schema, query, percorso assoluto, backslash o percent-encoding nel profilo iniziale. Risoluzione dei segmenti `.` e `..` senza uscire dalla radice; rifiuto di riferimenti ambigui e cicli di delega. La sezione è dichiarata separatamente, non mediante ancora URL. Le ancore legacy seguono v0.1. Percorsi con spazi o caratteri non ASCII restano questione aperta di fattibilità: non assumere compatibilità con ogni nome Git. Link ordinari non attivano acquisizione. Tutti i documenti del perimetro Git sono letti allo stesso SHA; il manifesto di capacità non autorizza accessi.

## B1.4 — Manifesti distinti
Dichiarazione progetto: versione, profilo, fonti, capacità richieste per il perimetro (N0 implicito; E1–E10 solo se usate). Proposta di sezione `Capacità richieste`, tabella `Capacità | Ambito | Necessaria` con ID esatti di A, ambito riferito alla fonte/competenza e booleano `true/false`. Una capacità necessaria non può essere declassata dal lettore; l'omessa dichiarazione di una capacità effettivamente usata è errore di contratto. Il manifesto del lettore è separato e riporta versione lettore, contratto/profilo, capabilityId, supporto, copertura, riferimento verifica, perimetro acquisizione e limiti di accesso/uso/divulgazione. `supported`, `partial`, `unsupported`, `not_evaluated` come A. Struttura macchina e validazione finale in B4. Nessuna autoattestazione di L2/L3.

## B1.5 — Casi da trasferire a C e quesiti PM02
- Versione sconosciuta, dichiarazione duplicata, namespace con punti vs slash, ID case-sensitive, mapping non iniettivo.
- Due tabelle valide separate da righe vuote; esempio recintato con ID identico; titolo duplicato; tabella incompleta; checkpoint singleton; delega ciclica e percorso fuori radice.
- Verificare con PM02: parsing GFM senza dipendenze rilevanti, compatibilità schede legacy, delimitazione delle sezioni e nomi Git, chiavi tuple e compatibilità modello attuale, gestione capacità dichiarate.

## Checkpoint
B1 proposta predisposta. Nessuna prova del parser eseguita, nessuna consultazione PM02 ancora effettuata. Le scelte di tabelle, slash, restrizioni sui percorsi e manifesto sono proposte tecniche reversibili, non decisioni dell’autorità competente. B2 deve definire firme, campi, cardinalità, alias, competenze e relazioni; B3 condizioni/pronunce/GitHub; B4 diagnostica. Tracciabilità MET/ORG/SD e S01–S02 resta riserva separata. PMDS v0.1 vigente, PM02.03 sospesa. Modello GPT-6.2 Sol Instant per B2, Medium solo previa richiesta se la frammentazione non basta.


---

## Appendice: B2 – Cardinalità e relazioni

# PM01.03.B2 — Campi, cardinalità, mapping e relazioni
30 dicembre 2026 — candidato non ratificato. D26; A e B1; S06 §§ D–E; S09. Baseline di riferimento [revisione di lavorazione D36 omessa] verificata in A, non nuovamente interrogata. Nessuna modifica GitHub.

## 1. Regole comuni
Il profilo markdown-git/1 usa le tabelle delimitate in B1. Nomi canonici inglesi, alias italiani espliciti; confronto delle intestazioni senza distinzione di maiuscole, rimozione dei soli spazi esterni. Nessun alias dedotto. Due intestazioni equivalenti sono errore. Valori ID case-sensitive secondo B1. Ogni riga deve avere il numero di celle dichiarato: nessun riempimento o troncamento silenzioso. Testo GFM decodificato una sola volta; celle testuali conservano anche il valore originale. Nessun HTML eseguibile. Cardinalità 1 = obbligatorio, 0..1 = facoltativo singolo, 0..n = lista facoltativa. Liste di riferimenti separate da virgola, spazi esterni rimossi, elementi vuoti o duplicati invalidi; nessun escaping interno perché la virgola è esclusa dagli ID. Nessuna lista implicita da testo libero.

| Valore | Significato |
|---|---|
| Colonna assente o cella vuota | non fornito |
| Nessuno / none | assenza dichiarata, solo dove ammessa |
| — / not_applicable | non applicabile, motivazione quando necessaria |
| Non determinabile / unknown | ignoto dichiarato |
| Fonte non acquisita | qualificazione del lettore, non valore inventato dal documento |
| Non interpretabile | qualificazione del lettore con diagnostica e valore originale |

I token riservati si applicano ai campi tipizzati, non a titolo o contenuto narrativo. Un valore ignoto non soddisfa un obbligo di identificazione, data o autorità. Le deroghe storiche v0.1 restano nel percorso v0.1; eventuale mapping storico v0.2 va dichiarato e non certificato.

## 2. Firme e campi N0
Il ruolo/competenza e la sezione B1 determinano la famiglia. In roadmap e decisions, la presenza di ID o id identifica una tabella candidata; intestazioni obbligatorie mancanti sono errore. In status, Campo/Valore (field/value) identifica il singleton; una sola tabella per checkpoint. Tabelle estranee senza firma non definiscono record. Una tabella con ID in status non è una definizione di attività. Per evitare collisioni, le tabelle avanzate devono stare in sezioni proprie dichiarate; firme avanzate in B3 o estensioni successive.

| Campo canonico | Alias IT | Cardinalità | Tipo e vincoli |
|---|---|---|---|
| id | ID | 1 | ID B1 |
| title | Titolo | 1 | testo non vuoto |
| type | Tipo | 1 | task, milestone per roadmap; decision per decisions |
| status | Stato | 1 | enumerazione dipendente da type |
| namespace | Namespace | 0..1 | uguale al namespace della fonte; nessun override implicito |
| parent | Genitore | 0..1 | riferimento a task/milestone; assenza dichiarata ammessa |
| depends_on | Dipende da | 0..n | riferimenti a task/milestone; AND, completamento prima dell'avvio |
| assigned_to | Responsabile | 0..1 | denominazione locale, non identità di attore dedotta |
| contributors | Collaboratori | 0..1 | testo locale; struttura avanzata E2 |
| priority | Priorità | 0..1 | scala canonica o mapping locale dichiarato |
| acceptance | Accettazione | 0..1 | valore scalare v0.1, non pronuncia per revisione |
| authorization | Autorizzazione | 0..1 | valore scalare v0.1, non permesso per fase dedotto |
| delivery | Distribuzione | 0..1 | valore scalare v0.1 |
| operativity | Operatività | 0..1 | valore scalare v0.1 |
| phase | Fase | 0..1 | testo locale; non identità di fase dedotta |
| category | Categoria | 0..1 | testo locale |
| benefit | Beneficio | 0..1 | testo locale |
| execution_risk | Rischio di esecuzione | 0..1 | valore locale, non rischio attuale |
| effort | Impegno | 0..1 | testo locale; nessuna conversione numerica implicita |
| evidenced_by | Evidenza | 0..1 | testo con eventuali link GFM; ciascun link è riscontro, non delega |
| content | Contenuto | 1 decisione | testo non vuoto |
| date | Data | 1 se ratificata | ISO 8601 data o timestamp con offset; altrimenti facoltativo |
| authority | Autorità | 1 se ratificata | denominazione esplicita, non derivata da autore Git |

Stati canonici N0: task/milestone proposed, planned, in_progress, in_review, completed, suspended, cancelled, superseded; decision proposed, approved, rejected, suspended, revoked, superseded. Per approved/revoked/superseded richiedere data e autorità della pronuncia documentata; se la storia non è determinabile, segnalare la lacuna senza ricostruirla. Acceptance: not_required, not_submitted, pending, accepted_with_reservations, accepted, rejected, unknown. Authorization: not_required, pending, granted, denied, revoked, unknown. Delivery: local, remote_branch, pull_request, integrated, published, unknown. Operativity: clear, at_risk, blocked, unknown. Nessuna transizione automatica. Valori canonici esatti; alias di valore v0.1 ammessi solo se presenti nel dizionario vigente, con confronto senza distinzione di maiuscole e spazi esterni. B4 dovrà congelare il dizionario completo e i codici di errore.

Checkpoint: field/value con chiavi canoniche date (Data), baseline (Baseline), current_work (Attività correnti), next_step (Prossimo punto di ripresa), findings (Criticità), pending_authorizations (Autorizzazioni pendenti), results (Risultati). Prime quattro obbligatorie; le altre se pertinenti. Chiavi univoche; baseline e lavoro corrente possono essere testo con riferimenti, senza creare record. Distinguere tipo di baseline e revisione quando disponibili. Non imporre SHA autoreferenziali.

## 3. Competenza e mapping
Vocabolario candidato per Competenza B1: identity, advancement, decision, checkpoint, hierarchy, dependencies, responsibility, priority, acceptance, authorization, delivery, operativity, evidence, relations. La cella contiene una lista di token separati da virgola. `advancement` copre definizione task/milestone (id/title/type/status) e, per default, campi N0 della roadmap salvo delega esplicita per proprietà. `decision` copre definizione e proprietà della decisione; `checkpoint` solo singleton. `identity` appartiene all'indice. Le altre competenze restringono le proprietà di una fonte, non autorizzano duplicazione della definizione. Una fonte secondaria che contribuisce proprietà deve usare una tabella `Riferimento | Proprietà | Valore` (reference/property/value), sezione dichiarata e competenza coerente. Non può definire id/title/type/status di nuovo. Chiave (riferimento, proprietà) unica. Il valore usa lo stesso tipo del campo canonico. La delega deve indicare esattamente record/perimetro, proprietà e fonte competente; proposta di tabella `Riferimento | Proprietà | Documento | Sezione` nella fonte delegante, con regole B1 per percorso e sezione. La delega trasferisce competenza, non identità. Fonte delegante non deve mantenere valore concorrente; conflitto tra primarie non risolto dalla data. Link Piano di dettaglio v0.1 resta nel percorso v0.1; mapping verso delega v0.2 esplicito, non automatico. Quesito PM02: fattibilità di contributi e deleghe per proprietà senza duplicazione del modello.

Priorità canoniche very_high/high/medium/low/very_low. Sezione facoltativa dichiarata nell'indice `Mapping priorità`, tabella `Valore locale | Valore canonico` (local_value/canonical_value), una sola corrispondenza per valore nel perimetro dichiarato. Conservare valore originale e regola; mapping assente o ambiguo non produce priorità canonica. Non ordinare scale diverse senza mapping. Mapping legacy per altri stati richiede regola versionata e validata, non inferenza dal titolo. Campi sconosciuti conservati con diagnostica, non usati per calcoli. Se necessari alla validità del perimetro, B4 impedisce nuova fotografia.

## 4. Relazioni N0 ed E2
N0: parent, depends_on, assigned_to, evidenced_by come sopra. E2: tabella in sezione dedicata con competenza relations. Firma `ID | Sorgente | Predicato | Destinazione` (id/source/predicate/target), tutti obbligatori; ID del legame qualificato nel namespace della fonte, distinto dalle altre identità e univoco. Facoltativi `Ambito/scope`, `Origine/origin` (riferimento o testo di provenienza), `Dal/valid_from`, `Al/valid_until` (ISO 8601), `Copertura/coverage` (testo), `Qualificazione/qualification` (declared, inferred, potential, excluded). Default declared per riga documentata; inferred richiede origine e regola esplicita (campo `Regola/rule`); non implica verità. Destinazione e sorgente riferimenti B1; riferimenti esterni non acquisiti conservati, non materializzati come attività. I predicati non autorizzano azioni. Condizioni e pronunce sono B3; la tabella E2 non simula condizioni mediante testo.

| Predicato | Verso e dominio iniziale | Vincolo |
|---|---|---|
| parent | task/milestone → task/milestone | unico padre; N0 unica rappresentazione iniziale |
| depends_on | task/milestone → task/milestone | N0 per semplice; E3 per qualificata |
| assigned_to | lavoro → attore/ruolo | E2 solo se identità attore/ruolo dichiarata in profilo esteso |
| contributes_to | lavoro/attore → lavoro/risultato | nessuna duplicazione del lavoro |
| related_to | elemento → elemento | nessuna simmetria materializzata |
| governed_by | elemento → decisione | non equivale ad attuazione |
| satisfies | risultato/lavoro → requisito | non equivale ad accettazione |
| evidenced_by | elemento → evidenza | non equivale a verifica positiva |
| supersedes | elemento → elemento dello stesso tipo | ambito ed efficacia espliciti; nessuna cancellazione |
| consolidates | lavoro → lavoro | no cicli, nessun doppio conteggio |
| includes | sessione/gruppo → lavoro | raggruppamento, non padre |

Per E2 il catalogo iniziale comprende i predicati sopra; quelli con tipi non ancora rappresentati sono riservati finché il profilo non ne definisce la famiglia (non inventare record). Altri predicati S03 restano nel contratto semantico, non automaticamente supportati dal profilo. Le relazioni semplici già dichiarate in N0 non vanno duplicate in E2; una ripetizione equivalente è diagnostica, una qualificazione incompatibile è conflitto. Parent e dipendenze semplici restano nelle colonne N0; non accettare righe E2 concorrenti. Nessuna propagazione automatica di stato, priorità, accettazione o impatto. Cicli di gerarchia e consolidamento invalidi; cicli di related_to non invalidi. Cicli delle dipendenze semplici bloccanti invalidi; condizioni alternative demandate a B3.

Esempio N0 (sezione roadmap dichiarata):

```markdown
| ID | Titolo | Tipo | Stato | Genitore | Dipende da | Priorità |
|---|---|---|---|---|---|---|
| M01 | Traguardo | milestone | in_progress | — | Nessuno | high |
| A01 | Analisi | task | completed | M01 | Nessuno | medium |
| A02 | Verifica | task | planned | M01 | A01 | Non determinabile |
```

Esempio E2 (sezione separata dichiarata):

```markdown
| ID | Sorgente | Predicato | Destinazione | Ambito |
|---|---|---|---|---|
| L01 | A02 | governed_by | D01 | criteri di verifica |
| L02 | A02 | related_to | A01 | confronto risultati |
```

D01 deve essere definita nella fonte decisioni competente; il completamento A01 non autorizza A02. L02 non è una seconda dipendenza.

## 5. Casi per C e consultazione PM02
- Alias duplicati, celle mancanti, token riservati in testo libero, ID case-sensitive, liste con elemento vuoto, campo ignoto necessario.
- Due tabelle roadmap separate da righe vuote; decisione senza autorità; checkpoint senza ridefinizione task.
- Delega per proprietà e conflitto tra primarie; mapping priorità non univoco; priorità originale conservata.
- Padre multiplo/ciclo; dipendenza semplice ciclica; related_to ciclica lecita; consolidamento non duplicato; sostituzione parziale senza propagazione.
- Riferimento esterno non acquisito; predicato con tipo riservato; relazione dedotta senza regola; doppia rappresentazione N0/E2.

## 6. Checkpoint
B2 proposta predisposta. Scelte non ratificate: firme per ruolo, tabelle di contributi/deleghe, mapping priorità, ID dei legami e catalogo E2 ristretto. Restano da formalizzare dizionario completo degli alias, famiglie avanzate E3–E10 e criteri di validazione B3/B4; non dichiarare completa la grammatica v0.2. Nessun test del parser o consultazione PM02 effettuati. PMDS v0.1 immutato; PM02.03 sospesa. Tracciabilità MET/ORG/SD e S01–S02 separata. Prossimo B3: condizioni, pronunce, revisioni e associazioni GitHub, con delimitazione delle ulteriori capacità. GPT-6.2 Sol Instant, Medium solo previa richiesta motivata se frammentazione insufficiente.


---

## Appendice: B3 – Condizioni, pronunce, Issue

# PM01.03.B3 — Condizioni, pronunce, revisioni e associazioni GitHub
30 dicembre 2026 — proposta tecnica non ratificata. D26; baseline di A `[revisione di lavorazione D36 omessa]`, non riverificata. Riferimenti: A, B1, B2, S06 e S09 R08-03/09/10/13. PMDS v0.1 immutato; nessuna implementazione o riattivazione PM02.03.

## 1. Convenzioni comuni
Tabelle GFM in sezioni esplicitamente dichiarate secondo B1; competenza della fonte secondo B2. Le firme avanzate sono distinte dalle definizioni roadmap. ID e riferimenti seguono B1, alias IT/EN espliciti, cardinalità B2. Gli ID delle righe avanzate sono univoci nel namespace, anche rispetto agli altri record. Nessuna deduzione da testo libero. Le capacità E3.CONDITIONS, E4.PRONOUNCEMENTS, E5.REVISIONS, E9.ISSUE_LINKS sono indipendenti; quando una tabella usa riferimenti a revisioni strutturate dichiara anche E5. Le colonne testuali non costituiscono nuove definizioni. La grammatica seguente è proposta, non capacità attestata del motore.

## 2. E3.CONDITIONS — condizioni per passaggio
Sezione dichiarata con competenza dependencies. Firma: ID | Attività | Passaggio | Gruppo | Oggetto | Predicato | Ambito | Revisione | Nota (id/activity/transition/group/subject/predicate/scope/revision/note). ID, attività, passaggio, gruppo, oggetto e predicato obbligatori; ambito e revisione obbligatori quando il predicato li richiede; nota facoltativa. Attività è riferimento a task/milestone; gruppo è token ID locale alla coppia attività/passaggio, non record. Passaggi iniziali: start, implement, verify, accept, integrate, publish, close. Oggetto è riferimento qualificabile B1. Nessuna condizione su un passaggio autorizza altri passaggi.

| Predicato | Oggetto | Criterio |
|---|---|---|
| completed | task/milestone | stato ufficiale completed |
| approved | decision | stato ufficiale approved |
| accepted | risultato/lavoro | pronuncia accepted, ambito e revisione espliciti |
| authorized | risultato/lavoro | pronuncia granted, ambito e revisione espliciti |
| verified | risultato/lavoro | pronuncia passed, criterio (ambito) e revisione espliciti |
| integrated | risultato/lavoro | distribuzione documentata riferita alla revisione |
| published | risultato/lavoro | pubblicazione documentata riferita alla revisione |
| event_confirmed | evidenza dichiarata | evento attestato esplicitamente dalla fonte competente; se famiglia non supportata, ignoto |
| manual | elemento | condizione narrativa non valutabile automaticamente, nota obbligatoria |

I predicati con revisione non possono essere soddisfatti da uno stato scalare N0 privo di tale qualificazione. I tipi non ancora definiti in B2 sono riservati: nessuna creazione implicita di risultato o evidenza. Un predicato manual non diventa vero per semplice presenza di testo.

Logica: AND tra righe dello stesso gruppo, OR tra gruppi della stessa attività/passaggio. Nessuna negazione o espressione eseguibile; nesting ulteriore rinviato. Valori true/false/unknown: AND falso se almeno un falso, vero se tutti veri, altrimenti ignoto; OR vero se almeno un vero, falso se tutti falsi, altrimenti ignoto. False significa condizione documentata non soddisfatta, unknown significa informazione insufficiente/non interpretabile/non acquisita. Nessun gruppo dichiarato significa nessuna condizione avanzata dichiarata, non autorizzazione. Le dipendenze N0 restano prerequisiti cumulativi di start, in AND con eventuale espressione E3 di start. Non duplicare la stessa condizione in entrambe le rappresentazioni.

```markdown
| ID | Attività | Passaggio | Gruppo | Oggetto | Predicato | Ambito | Revisione | Nota |
|---|---|---|---|---|---|---|---|---|
| C01 | A02 | publish | G1 | A02 | verified | funzionale | R02 | |
| C02 | A02 | publish | G1 | A02 | authorized | pubblicazione | R02 | |
| C03 | A02 | publish | G2 | D03 | approved | | | Procedura alternativa esplicitamente deliberata |
```
Esempio puramente logico: G2 non concede di per sé autorizzazione a pubblicare. L'autorità operativa deve comunque essere verificata separatamente. La soddisfazione delle condizioni non modifica stato, operatività dichiarata o autorizzazione. Le condizioni alternative non devono essere trattate come dipendenze cumulative. B4/C devono distinguere cicli N0 invalidi da cicli E3 potenzialmente risolvibili mediante alternative; nessuna dichiarazione automatica di deadlock per il solo grafo E3.

## 3. E4.PRONOUNCEMENTS — pronunce indipendenti
Sezione dichiarata con competenza verification, acceptance, authorization o delivery (estensione del dizionario B2 proposta). Firma: ID | Oggetto | Dimensione | Ambito | Revisione | Esito | Autorità | Data | Evidenza | Riserve | Sostituisce (id/subject/dimension/scope/revision/outcome/authority/date/evidence/reservations/supersedes). Prime otto colonne obbligatorie per pronunce effettive; evidenza obbligatoria per verifica, riserve obbligatorie per accepted_with_reservations, sostituisce facoltativo singolo. Oggetto è riferimento a record definito; revisione è riferimento E5 oppure riferimento immutabile esplicito (vedi §4); ambito identifica il criterio o la facoltà locale in modo esatto, non mediante somiglianza. Data ISO 8601 secondo B2; autorità dichiarata, non autore Git dedotto.

| Dimensione | Esiti ammessi |
|---|---|
| verification | passed, failed, inconclusive |
| acceptance | accepted, accepted_with_reservations, rejected |
| authorization | granted, denied, revoked |
| delivery | local, remote_branch, pull_request, integrated, published |

Pending/not_submitted/not_required sono stati documentati, non pronunce effettive. Non fabbricare una pronuncia a partire da uno scalare. Esecuzione, consolidamento e operatività rimangono dimensioni distinte; le pronunce non le aggiornano automaticamente. Una verifica positiva non equivale ad accettazione. Una accettazione con riserve non soddisfa il predicato accepted (salvo futura condizione esplicita distinta, non inclusa in questo profilo). Le riserve devono indicare il limite e, se pertinente, il riesame o riferimento al residuo. Nessuna autorizzazione implicita alla pubblicazione.

La chiave di confronto è oggetto/dimensione/ambito/revisione. Pronunce storiche immutabili; una nuova pronuncia può sostituirne una precedente mediante riferimento esplicito nella stessa chiave, senza cancellarla. Revoca deve riferire il grant interessato. Nessun ordinamento temporale implicito per risolvere due pronunce concorrenti incompatibili: diagnostica e valore effettivo ignoto. Più pronunce coerenti per la stessa chiave conservano provenienza; non si sommano. La sostituzione parziale è rappresentata con ambiti distinti; se il precedente ambito è indivisibile, non dedurre la parte residua. Scadenze o condizioni narrative di un permesso richiedono valutazione esplicita: non presumere validità indefinita. Il lettore non è un sistema di controllo accessi.

## 4. E5.REVISIONS — riferimenti a revisioni
Riferimento immutabile Git candidato: `git:owner/repository@<SHA completo>`; identifica una revisione del repository, non un oggetto PMDS. Non usare branch, tag mobile o data come identità immutabile. Per componenti e documenti con revisioni autonome, tabella dichiarata: ID | Oggetto | Revisione locale | Evidenza (id/subject/local_revision/evidence), tutti obbligatori. ID è record di revisione secondo B1, oggetto riferimento a record definito, revisione locale testo esatto, evidenza riferimento alla versione conservata. La coppia oggetto/revisione locale è unica nel perimetro. Una copia non è automaticamente una revisione. La pronuncia può riferire un ID revisione appartenente all'oggetto oppure un riferimento Git immutabile; l'ambito specifica la parte verificata. Per una configurazione composta, riferimenti multipli qualificati sono una futura estensione: non concatenare revisioni in una cella singola. Non attestare equivalenza tra head PR, merge, deploy o export senza evidenza esplicita. Se la revisione non è identificabile, preservare la nota storica ma non attestare una pronuncia qualificata. Quesito PM02: discriminazione sintattica Git vs chiave PMDS e compatibilità SHA con acquisizione attuale.

## 5. E9.ISSUE_LINKS — integrazione GitHub opzionale
R08-10: distinguere associazione, evidenza e delega di fonte. La presente grammatica definisce solo associazione e priorità documentale diretta; delega di stato a Issue resta fuori dal profilo iniziale. Nessuna riattivazione PM02.03.

Sezione dichiarata, competenza issue_links (aggiunta candidata B2). Firma: ID | Attività | Repository | Issue | Ambito (id/activity/repository/issue/scope). Prime quattro obbligatorie; ambito facoltativo. Repository esplicito owner/name, numero Issue intero positivo in decimale senza zeri iniziali. Identità provider GitHub/repository/numero; normalizzazione del repository solo secondo regole provider da validare con PM02, preservando originale. Il tipo Issue deve essere verificato se acquisito: una PR non è una Issue associabile tramite questa tabella. Non usare titolo, etichetta, URL simile o numero isolato come criterio di associazione. Unicità della coppia attività/Issue/ambito; molti-a-molti ammesso. Riferimenti esterni non autorizzano acquisizione. Non acquisito, non accessibile, non trovato e tipo errato sono esiti distinti; un 404 non prova inesistenza in assenza di accesso verificato.

Priorità documentale diretta: sezione distinta, competenza issue_priority; firma Repository | Issue | Priorità | Ambito (repository/issue/priority/scope), prime tre obbligatorie, ambito facoltativo. Una sola primaria per Issue/ambito; mapping locale B2 e provenienza conservati. Nessun task fittizio. Non sovrascrivere la priorità dell'attività o quella nativa del provider. Presentare separatamente: (a) priorità documentale diretta, (b) priorità di ciascuna attività associata, (c) eventuale priorità nativa con regola provider esplicita. Nessun massimo/minimo automatico tra priorità divergenti; nessuna interpretazione automatica delle label.

```markdown
| ID | Attività | Repository | Issue | Ambito |
|---|---|---|---|---|
| I01 | A01 | esempio/progetto | 42 | analisi |
| I02 | A02 | esempio/progetto | 42 | verifica |

| Repository | Issue | Priorità | Ambito |
|---|---|---|---|
| esempio/progetto | 43 | high | backlog |
```
Le due tabelle devono trovarsi in sezioni distinte dichiarate. La chiusura della Issue 42 non completa A01/A02; la Issue 43 può avere priorità documentale senza attività associata. Le liste GitHub hanno tempi di acquisizione separati dai documenti Git. La mancata acquisizione non cancella associazioni documentate. Non divulgare riferimenti privati tramite diagnostica o cache pubblica.

## 6. Fixture da trasferire a C
| ID candidato | Caso | Esito atteso |
|---|---|---|
| B3-F01 | AND vero/ignoto; OR vero/ignoto; OR falso/ignoto | ignoto; vero; ignoto |
| B3-F02 | prerequisito N0 completato, autorizzazione publish ignota | nessuna autorizzazione inferita |
| B3-F03 | verifica passed R01, richiesta R02 | non soddisfatta se evidenza insufficiente: unknown |
| B3-F04 | accettazione con riserve | conservata, non equivale ad accepted |
| B3-F05 | grant sostituito da revoca esplicita | permesso revocato nel medesimo ambito |
| B3-F06 | due pronunce incompatibili senza sostituzione | conflitto, effettivo ignoto |
| B3-F07 | condizione narrativa/stagionale | unknown senza attestazione competente |
| B3-F08 | ciclo E3 con alternativa indipendente | non dichiarare deadlock dal solo ciclo |
| B3-F09 | Issue chiusa associata a due task con priorità diverse | stati invariati, entrambe priorità preservate |
| B3-F10 | Issue non acquisita/404/PR | esiti distinti, nessuna cancellazione automatica |
| B3-F11 | priorità diretta senza task | conservata, nessun record fittizio |
| B3-F12 | accesso revocato a fonte privata | nessuna esposizione della fotografia o riferimenti riservati |

## 7. Checkpoint e limiti
B3 predisposto; nessun test eseguito. Proposte autonome da ratificare: forma OR di gruppi AND, passaggi enumerati, firme e competenze avanzate, sintassi revisioni Git, regola conservativa accepted, sostituzione esplicita, separazione priorità Issue. Restano da definire in B4 il dizionario finale, severità e comportamento per capacità non supportate, inclusi conflitti e riferimenti irrisolti. E5 configurazioni composte, E7 ricorrenze ed E8 eccezioni strutturate non sono integralmente specificate in B3; dichiarare copertura parziale, non conformità piena. Verificare con PM02 fattibilità delle tabelle, valutazione trivalente, pronunce e mapping revisioni, associazioni molti-a-molti e compatibilità del modello UI. Consultazione effettiva prevista in D. Tracciabilità MET/ORG/SD e S01–S02 resta riserva separata. Nessuna modifica GitHub. Prossimo B4 con GPT-6.2 Sol Instant, Medium solo previa richiesta motivata se frammentazione insufficiente.


---

## Appendice: B4 – Diagnostica e sicurezza

# PM01.03.B4 — Validazione, diagnostica e copertura
30 dicembre 2026. Candidato D26, non ratificato. Baseline di riferimento verificata in A: [revisione di lavorazione D36 omessa], non riverificata in questo sottoblocco. Fonti riaperte: A, B1–B3, S09/07. PMDS v0.1 immutato.

## 1. Ordine normativo candidato
1. Verificare facoltà di accesso, uso e divulgazione prima di acquisire o esporre dati.
2. Identificare contratto e profilo, senza fallback implicito; mantenere percorso v0.1 separato.
3. Verificare indice, sezioni, capacità richieste e revisione delle fonti.
4. Interpretare strutture GFM delimitate secondo B1; validare firme, alias, tipi e cardinalità B2/B3.
5. Risolvere identità, competenze, deleghe e riferimenti; non usare ordine temporale come precedenza.
6. Valutare relazioni, condizioni e pronunce solo nel perimetro supportato; distinguere fatto documentato, osservato, dedotto e ignoto.
7. Validare proiezione e copertura, decidere se sostituire la fotografia. Nessuna modifica alle fonti.

## 2. Catalogo diagnostico candidato
Codici stabili proposti, non sostituiscono quelli v0.1. Ogni esito riporta categoria (documento, lettore, acquisizione, sicurezza), severità, capacità, fonte/revisione, posizione se disponibile, proprietà/perimetro interessato, conseguenza, spiegazione e rimedio. Nessun contenuto riservato in messaggi pubblici.

| Codice | Severità | Conseguenza |
|---|---|---|
| VERSION_UNSUPPORTED | critica | nessuna interpretazione del profilo sconosciuto |
| DECLARATION_AMBIGUOUS | errore | non selezionare arbitrariamente il profilo |
| REQUIRED_SOURCE_UNAVAILABLE | critica | non sostituire fotografia |
| REVISION_INCONSISTENT | critica | non unire documenti Git di revisioni diverse |
| SECTION_AMBIGUOUS | errore | non scegliere sezione arbitrariamente |
| PATH_INVALID | errore | non seguire percorso; se rischio accesso, blocco critico |
| RECORD_INVALID | errore | firma, tipo o campo obbligatorio invalido |
| ALIAS_COLLISION | errore | due colonne per stessa proprietà, anche se valori uguali |
| ID_DUPLICATE | errore | identità non univoca |
| MAPPING_COLLISION | errore | mapping non iniettivo ove richiesto |
| PRIMARY_CONFLICT | errore | valore effettivo ignoto |
| DELEGATION_CYCLE | errore | nessuna risoluzione arbitraria |
| HIERARCHY_INVALID | errore | genitori multipli o ciclo |
| DEPENDENCY_CYCLE | errore | ciclo bloccante N0; non applicare automaticamente a E3 |
| REFERENCE_UNRESOLVED | avviso | riferimento preservato; se indispensabile, errore |
| CONDITION_UNKNOWN | avviso | non soddisfatta in senso autorizzativo; non equiparare a false |
| PRONOUNCEMENT_CONFLICT | errore | valore effettivo ignoto, nessuna precedenza temporale |
| PRIORITY_UNMAPPED | avviso | valore originale conservato |
| ISSUE_NOT_ACQUIRED | avviso | associazione documentata conservata |
| ISSUE_TYPE_INVALID | errore | non trattare PR come Issue |
| CAPABILITY_UNDECLARED | errore | capacità usata ma non dichiarata |
| CAPABILITY_LIMIT | avviso/errore | limite lettore, errore se indispensabile |
| OPTIONAL_SOURCE_UNAVAILABLE | avviso | copertura ridotta, non assenza dichiarata |
| HISTORICAL_DATE_UNKNOWN | avviso | sola deroga storica v0.1 già autorizzata, non estesa a nuove pronunce |
| ACCESS_UNCERTAIN | critica | oscurare perimetro non autorizzato anche da cache |
| ACCESS_REVOKED | critica | impedire esposizione, isolare o eliminare copie secondo facoltà e regole applicabili |
| SNAPSHOT_RETAINED | informazione | indicare età e causa, solo se ancora autorizzato |

Un avviso diventa errore se impedisce di determinare una proprietà indispensabile nel perimetro dichiarato. Non declassare errori per ottenere una dashboard completa. Un unknown esplicitamente ammesso non è di per sé errore: distinguere valore ignoto valido da violazione strutturale. Non applicare automaticamente severità v0.2 al percorso v0.1.

## 3. Manifesti e fotografia
Manifesto lettore candidato: contractVersion, profileId, profileVersion, readerId, readerVersion; elenco capabilityId, support (supported/partial/unsupported/not_evaluated), coverage (forme e regole incluse/escluse), verificationReference; acquisitionScope e limiti access/use/disclosure. Supporto verificato richiede riferimento a prova, non semplice dichiarazione. Manifesto progetto B1 separato; N0 implicito, capacità avanzate esplicite per ambito. La dichiarazione facoltativa non può nascondere una dipendenza effettivamente indispensabile.

Decisione di aggiornamento: in assenza di errori o critici, aggiornare con avvisi e copertura dichiarata; altrimenti conservare l'ultima fotografia valida autorizzata o dichiarare indisponibilità. Per il primo lettore si propone atomicità dell'intera fotografia del progetto, non merge di porzioni vecchie e nuove. Un futuro isolamento per sotto-perimetri richiede contratto e prove specifici. Registrare separatamente ultimo tentativo, ultima acquisizione riuscita, ultima fotografia valida, tempi e revisioni delle liste GitHub. La revoca o incertezza prevale sul fallback: nessun dato, link, log, esportazione o aggregato riservato esposto. Non promettere cancellazione di copie esterne già divulgate.

## 4. Chiusura delle riserve di rappresentazione
Le seguenti integrazioni sono proposte semantiche, non nuove firme normative congelate. E5: configurazione composta come insieme di membri (oggetto, revisione, ruolo/ambito, condizione individuale); distinguere applicata e osservata, fonte e data; nessuna equivalenza implicita. E4: aggiungere qualificazioni facoltative ambiente, popolazione, campione, metodo, esclusioni, criterio e copertura; non estendere una pronuncia oltre il suo ambito. E6: perimetro dichiarato, unità terminali deduplicate, esclusioni esplicite; nessuna percentuale universale. E7: distinguere regola ricorrente, occorrenza identificata e osservazione continuativa; evento/scadenza e riscontro, nessuna generazione automatica di task. E8: distinguere riserva/rischio/obbligo, trasferimento, presa in carico e assolvimento; titolare, scadenza/evento, evidenza e stato separati; nessuna riapertura automatica. E10: provenienza e tempi per fonte, nessuna integrazione privata o Drive autorizzata. E2: copertura e residuo di sostituzione parziale espliciti, non dedotti.

Perimetro iniziale da sottoporre a PM02: N0 e forme effettivamente specificate B1–B3; E4/E5 parziali, E6/E7/E8/E10 non integralmente formalizzate. Non dichiarare complete queste capacità. Le firme mancanti e le qualificazioni sopra vanno definite in integrazione B prima di dichiarare supporto al relativo modulo; alternativa da ratificare PM00: rinvio esplicito a successivo profilo. Integrare competenze B2 con verification, issue_links, issue_priority e quelle delle future sezioni solo dopo definizione delle firme. Resta aperta la forma macchina definitiva dei manifesti e la delimitazione dei percorsi con spazi/non ASCII.

## 5. Casi minimi per C
D01 versione ignota; D02 due tabelle separate; D03 alias duplicati; D04 conflitto primarie; D05 ciclo N0 vs alternativa E3; D06 capacità indispensabile non supportata vs facoltativa; D07 unknown ammesso vs campo obbligatorio invalido; D08 revoca dopo snapshot valido; D09 errore senza snapshot; D10 fonti Git incoerenti e liste Issue con tempi distinti; D11 mapping priorità non disponibile; D12 pronunce concorrenti; D13 configurazione composta non supportata. Sono specifiche di casi, non test eseguiti.

## 6. Checkpoint
B4 predisposto, B complessivamente candidato con riserve esplicite. Consultazione preliminare PM02 anticipata su approvazione della committenza, prima di C. Nessuna implementazione, migrazione, pubblicazione o modifica GitHub; PM02.03 sospesa. Tracciabilità MET/ORG/SD e S01–S02 ancora pendente. Modello GPT-6.2 Sol Instant; Medium solo previa autorizzazione motivata.
