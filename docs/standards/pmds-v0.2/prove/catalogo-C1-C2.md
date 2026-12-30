> **Catalogo di specifiche di prova, non rapporto di test eseguiti.** Il corpus documenta input e oracoli attesi e richiede implementazione/harness per la verifica; v0.1 resta operativo.

# PM01.03 — C1–C2: specifiche di collaudo candidate
30 dicembre 2026. Baseline di analisi [revisione di lavorazione D36 omessa], non riacquisita. Fonti locali: A–B5, R2A/R2B/R3–R4, rapporto PM02 §8, PMDS-v0.1. Nessun test del prodotto eseguito. Le prove sono specifiche di input e oracoli, non certificazione.

## Convenzioni
Ogni riga è una fixture parametrica indipendente: partire da un progetto sintetico valido, applicare solo la mutazione indicata, confrontare record, proprietà, provenienza, diagnostica, richieste e fotografia. P = promozione ammessa se nessun altro errore; R = rifiuto candidato e mantenimento ultima fotografia valida autorizzata, altrimenti indisponibile; S = soppressione esposizione del perimetro non autorizzato. Diagnostica secondo B4+B5; un avviso indispensabile diventa errore. I casi positivi non attestano supporto fino all'esecuzione. Le fixture legacy devono usare oracoli acquisiti dalla baseline effettiva, non risultati inventati.

## C1 — input di riferimento
Indice README: sezione `Standard documentale`, tabella Campo/Valore con Identificativo progetto `demo`, Standard `PMDS`, Versione standard `0.2`, Profilo di scambio `markdown-git`, Versione profilo `1`, Lingua `it`. Sezione `Fonti ufficiali`: Ruolo/Documento/Namespace/Sezione/Competenza; roadmap `[R](roadmap.md)` default `Record roadmap` advancement; decisions `[D](decisions.md)` default `Record decisioni` decision; status `[S](STATUS.md)` default `Checkpoint` checkpoint. Tutti acquisiti allo stesso SHA sintetico (40 caratteri `a`). Fonti aggiuntive e capacità dichiarate solo nei casi pertinenti. Roadmap:

```markdown
## Record roadmap
| ID | Titolo | Tipo | Stato | Genitore | Dipende da |
| --- | --- | --- | --- | --- | --- |
| M | Milestone | milestone | in_progress | | |
| A | Primo | task | completed | M | |
| B | Secondo | task | planned | M | A |
```
Decisione D, titolo Decisione, tipo decision, stato approved, contenuto Test, data 2026-12-30, autorità Responsabile. Checkpoint Campo/Valore: Data 2026-12-30, Baseline SHA sintetico, Attività correnti B, Prossimo punto di ripresa B. Atteso tre record roadmap e una decisione, parent A/B→M, depends_on B→A soddisfatta, B resta planned; checkpoint singleton, nessuna autorizzazione inferita. Celle vuote facoltative trattate come non fornite (scelta candidata).

## C1 — catalogo parametrico
| ID | Mutazione/input | Oracolo | Diagnostica / fotografia |
|---|---|---|---|
| G01 | BOM iniziale e CRLF | stesso modello, posizione originale | nessuna / P |
| G02 | titolo `A\\|B`; pipe preceduta da due backslash | primo una cella; secondo separatore, se cardinalità errata rifiuto | RECORD_INVALID nel secondo caso invalido / P o R |
| G03 | code span con pipe non escaped | fuori profilo nella tabella dichiarata | RECORD_INVALID / R |
| G04 | record fittizio in fence, quote, lista, HTML, blocco indentato | nessun record fittizio, HTML non eseguito | nessuna se delimitazione certa / P |
| G05 | due tabelle roadmap separate da riga vuota | entrambe acquisite | nessuna / P |
| G06 | tabella sotto sottosezione non dichiarata | esclusa | nessuna / P |
| G07 | heading dichiarato duplicato; assente; Setext | nessuna selezione implicita | SECTION_AMBIGUOUS o SECTION_MISSING / R |
| G08 | firma parziale; firme concorrenti; celle mancanti | nessuna definizione ambigua | RECORD_INVALID / R |
| G09 | tabella estranea inequivocabile | ignorata | nessuna / P |
| G10 | colonne ID e id anche uguali | collisione | ALIAS_COLLISION / R |
| G11 | campo extra X=abc | conservare originale senza inferenze | FIELD_UNKNOWN / P; CAPABILITY_LIMIT / R se indispensabile |
| G12 | testo narrativo `Nessuno`; stato obbligatorio ignoto; lista A,,B | testo letterale; enum/lista invalidi | RECORD_INVALID per invalidi / R |
| I01 | namespace area.sub e area/sub; ID A e a | quattro identità distinte | nessuna / P |
| I02 | ID A%20, namespace area//sub, ID con slash | niente decoding | RECORD_INVALID / R |
| I03 | due ID identici o collisione record/legame | nessun overwrite | ID_DUPLICATE / R |
| I04 | mapping due originali→stesso ID | rifiuto | MAPPING_COLLISION / R |
| I05 | riferimento breve in namespace diverso; riferimento esterno | nessuna ricerca implicita né fetch | REFERENCE_UNRESOLVED / P se non indispensabile |
| I06 | riferimento con più candidati per configurazione ambigua | nessuna scelta | REFERENCE_AMBIGUOUS / R |
| F01 | ../ oltre radice, query, fragment, slash doppio, percent, spazio | zero fetch destinazione | PATH_INVALID / R se necessario |
| F02 | link ordinario fuori perimetro | non acquisito; link riservato non esposto | LINK_OUT_OF_SCOPE / P o S secondo policy |
| F03 | percorso canonico fuori allowlist, symlink/submodule | zero fetch destinazione | PATH_INVALID o controllo accesso / R o S |
| F04 | profondità 17, 129 file, file >2 MiB | limite esplicito, niente acquisizione oltre limite | CAPABILITY_LIMIT / R se necessario |
| K01 | contributo priority secondario con delega valida | valore e provenienza secondaria | nessuna / P |
| K02 | stesso contributo senza delega anche se primaria vuota | nessuna attribuzione | PRIMARY_CONFLICT / R (codice candidato) |
| K03 | due primarie o destinatari concorrenti; delega proprietà non competente | nessun latest-wins | PRIMARY_CONFLICT / R |
| K04 | catena valida A→B→C senza valore intermedio; poi ciclo | provenienza C; ciclo rifiutato | DELEGATION_CYCLE nel ciclo / P o R |
| K05 | mapping locale urgente→high, normale→high; poi mapping urgente→low concorrente | mapping molti-a-uno valido; conflitto non risolto | PRIORITY_UNMAPPED / P senza canonico, R se indispensabile |
| K06 | checkpoint duplicato; decisione approved senza data/autorità | rifiuto | RECORD_INVALID / R |
| R01 | genitore multiplo o ciclo parent | niente gerarchia invalida | HIERARCHY_INVALID / R |
| R02 | A dipende da A; A↔B | ciclo N0 bloccante | DEPENDENCY_CYCLE / R |
| R03 | related_to A↔B | due archi, non deadlock | nessuna / P |
| R04 | due archi paralleli scope x/y; duplicato semantico | distinti x/y, duplicato non contato due volte | codice duplicato semantico da ratificare / P salvo conflitto |
| R05 | validità scaduta, precisione data incerta, potential/excluded/inferred | conservare, non usare come prerequisito; incerto unknown | nessuna o CONDITION_UNKNOWN se pertinente / P |
| R06 | inferred senza regola; endpoint incompatibile; parent in E2 | non materializzare relazione invalida | RECORD_INVALID / R |
| R07 | supersedes con scope parziale; consolidates | nessuna propagazione fuori scope o somma automatica | nessuna / P |
| C01 | tutte le coppie T,F,U per AND e OR | tabella trivalente sotto | CONDITION_UNKNOWN se esito U / P |
| C02 | gruppo vuoto o duplicato semantico | invalido | RECORD_INVALID / R |
| C03 | nessuna condizione; N0 true + E3 unknown | assenza distinta da true; avvio unknown, nessun grant | CONDITION_UNKNOWN nel secondo / P |
| C04 | verifica R01 passed, richiesta R02 | unknown | CONDITION_UNKNOWN / P |
| C05 | accepted_with_reservations; richiesta accepted | non soddisfatta; riserva preservata | nessuna / P |
| C06 | manual narrativo; ciclo E3 con alternativa vera | unknown per manual; alternativa vera senza deadlock automatico | CONDITION_UNKNOWN se pertinente / P |
| C07 | approved su task; predicato qualificato senza scope/rev | incompatibile | CONDITION_TYPE_INVALID o RECORD_INVALID / R |
| P01 | grant e revoca esplicita stessa chiave | revocato, storico conservato | nessuna / P |
| P02 | pronunce concorrenti incompatibili; scalare incompatibile stesso scope/rev | effettivo unknown | PRONOUNCEMENT_CONFLICT / R |
| P03 | sostituzione ciclica o chiave diversa | invalida | RECORD_INVALID / R |
| P04 | verifica su campione x, richiesta y; revoca scope diverso | nessuna generalizzazione | CONDITION_UNKNOWN o CAPABILITY_LIMIT / P o R se indispensabile |
| P05 | autorizzazione necessaria unknown | non concessa | AUTHORIZATION_UNKNOWN / P |
| P06 | riferimento operativo a decisione superata vs storico esplicito | storico preservato | DECISION_SUPERSEDED_REFERENCE solo operativo / P |
| E01 | SHA completo maiuscolo; branch/tag al posto di SHA | digest canonico e originale; branch/tag invalidi | RECORD_INVALID nel secondo / P o R |
| E02 | revisione locale duplicata; evidenza mancante | nessuna equivalenza implicita | ID_DUPLICATE o RECORD_INVALID / R |
| E03 | configurazione composta indispensabile | fuori profilo, non concatenare | CAPABILITY_LIMIT / R |
| E04 | evidenza non verificabile; Git diverso da live | non prova negativa; due fatti distinti | EVIDENCE_UNVERIFIABLE, DOCUMENTED_OBSERVED_DIVERGENCE / P |
| J01 | Issue 7 chiusa associata A e B con priorità diverse | entrambe associazioni e priorità, stati invariati | nessuna / P |
| J02 | priorità diretta Issue 8 senza task | zero task fittizi | nessuna / P |
| J03 | PR, 404 ambiguo, non acquisita | tipo errato distinto da indisponibilità | ISSUE_TYPE_INVALID o ISSUE_NOT_ACQUIRED / P salvo indispensabilità |
| J04 | Repo Owner/Repo vs owner/repo; numero 0, 01, >2^53-1 | stessa identità provider; numeri invalidi | RECORD_INVALID per numeri / R |
| J05 | scope omesso vs esplicito; rinomina senza mapping | non fondere scope; nessuna equivalenza inventata | nessuna / P |

Trivalenza (ordine coppie TT, TF, TU, FT, FF, FU, UT, UF, UU): AND = T,F,U,F,F,F,U,F,U; OR = T,T,T,T,F,U,T,U,U. Nessuna valutazione concede autorizzazioni o modifica stato.

## C2 — compatibilità, sincronizzazione e sicurezza
| ID | Input | Oracolo | Diagnostica / fotografia |
|---|---|---|---|
| L01 | snapshot v0.1 Project Monitor alla baseline fissata | golden ID/stati/relazioni/diagnostica/aggregazioni invariati | confronto esatto; golden da acquisire |
| L02 | snapshot legacy sintetico alla revisione fissata | stesso modello e comportamento precedente | golden da acquisire |
| L03 | scheda v0.1, ancore, campi opzionali, consolidamento ciclico e conteggio sovrapposto | controlli legacy preservati, nessuna conversione automatica | V20/V21 legacy invariati |
| L04 | versione/profilo ignoto o doppia dichiarazione | nessun fallback | VERSION_UNSUPPORTED o DECLARATION_AMBIGUOUS / R |
| L05 | alternanza CV→PM→demo→CV | cache e filtri isolati, ID qualificati, N/D distinto da zero | nessuna contaminazione |
| S01 | acquisizione riuscita, modello invalido | nessun merge vecchio/nuovo | errore strutturale / R |
| S02 | fonte necessaria vs facoltativa indisponibile | R per necessaria; P con copertura esplicita per facoltativa | REQUIRED_SOURCE_UNAVAILABLE / OPTIONAL_SOURCE_UNAVAILABLE |
| S03 | capacità necessaria vs facoltativa non supportata | R per necessaria; P con copertura esplicita per facoltativa | CAPABILITY_LIMIT |
| S04 | errore senza cache; cache incompatibile per versione/configurazione | indisponibile, niente fallback incompatibile | errore originario / R |
| S05 | due SHA documentali; lista Issue con tempo distinto | primo incoerente; secondo non atomico dichiarato | REVISION_INCONSISTENT / R nel primo |
| S06 | errore con cache autorizzata compatibile | ultima valida, tempi tentativo/acquisizione/valida distinti | SNAPSHOT_RETAINED / R |
| A01 | revoca dopo snapshot valido | soppressione anche cache, log, link e aggregati | ACCESS_REVOKED / S |
| A02 | sessione scaduta in tab nascosta, ritorno, rete interrotta | nessuna nuova esposizione con accesso incerto | ACCESS_UNCERTAIN / S |
| A03 | lettura autorizzata, divulgazione negata | niente contenuto riservato in output pubblico | DISCLOSURE_UNAUTHORIZED / S |
| A04 | pubblico tenta accesso privato; link esterno non autorizzato | zero richieste fuori allowlist; nessun token/log riservato | controllo accesso / S |
| A05 | copia già vista prima revoca | non promettere cancellazione retroattiva | limite documentato |
| A06 | contatore richieste su J01–J05 | nessuna richiesta aggiuntiva rispetto acquisizione autorizzata | differenza zero |

## CT-ORG-01 — scenario sintetico
Un progetto demo, milestone LINEA-A e LINEA-B; task METODO e PMDS figli di A, MOTORE e UI figli di B. METODO completed, PMDS in_progress, MOTORE planned dipende da PMDS, UI suspended. Revisioni locali indipendenti METODO=1.0, PMDS=0.2, MOTORE=0.7 con evidenze sintetiche; responsabilità PM01/PM02/PM03. Variante: spostare UI sotto A mantenendo ID e conservando fotografia precedente; non cambiare stato. Variante: PMDS bloccato, UI indipendente non acquisisce automaticamente blocco. Attesi CT-ORG-01.1–10: un progetto, due linee, gerarchia, responsabilità e dipendenza esplicite; tre revisioni autonome; conteggio terminali distinti (A 1/2, B 0/2, totale 1/4 se regola terminali approvata; sospeso incluso); copertura lettore separata, non media; storico preservato, filtro linea/prodotto senza duplicati. Proiezione avanzata prodotto e aggregazioni E6 non certificate; se non supportate, dichiarare limite anziché inventare percentuale. Caso di prova, non riorganizzazione effettiva.

## Tracciabilità V01–V34
V01 G08/indice senza identità; V02 L04; V03 S02; V04 K04; V05 G07; V06 S02; V07 I03; V08 I02; V09 I05; V10 I06; V11 G08; V12 G11; V13 I03; V14–15 R01; V16–17 R02; V18 C07; V19 C06; V20–21 L03 (E6 rinviato); V22 G12; V23 P02; V24 K05; V25 P05; V26 K06; V27 P06; V28 E04; V29 E04; V30 K03; V31 A01/A02/A04; V32 A03; V33 S05; V34 F02/F03. B3-F01–F12: C01,C03,C04,C05,P01,P02,C06,C06,J01,J03,J02,A01. B4 D01–D13: L04,G05,G10,K03,R02/C06,S03,G12/C03,A01,S04,S05,K05,P02,E03. B1/B2 e PM02 §8 coperti per gruppi; confronto puntuale degli oracoli ancora necessario.

## Residui prima della ratifica tecnica
Inventario completo alias di valore v0.1 non presente come dizionario macchina nei documenti esaminati: non inventarlo. Congelare firme, alias, competenze avanzate (incluse revisioni), schema JSON manifesto e ambito macchina, codici per duplicato semantico e limiti di acquisizione; distinguere conflitto strutturale da unknown valido. Acquisire golden legacy e materializzare fixture Markdown/JSON indipendenti; specifiche parametriche qui non sono corpus eseguibile. FT/CA originari da mantenere e collegare ai golden. Nessun test prodotto, nessuna modifica GitHub. C1–C2 predisposti a livello di catalogo, non chiusi definitivamente. Prossimo D: consolidare residui o sottoporli esplicitamente a PM00; Instant, escalation solo previa autorizzazione se necessario.
