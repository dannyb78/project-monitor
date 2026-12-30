> **D37:** addendum metodologico ratificato. La qualifica «candidato» nelle sezioni storiche R3–R4 descrive lo stato della stesura precedente; le disposizioni metodologiche elencate restano integralmente preservate.

# Addendum metodologico — ratificato D37

Le disposizioni MET-32, ORG-20, ORG-25 e ORG-28 sono state approvate come impostazione D36. Il testo sottostante mantiene la formulazione candidata del blocco R3–R4.

## Impatto delle due linee di Project Monitor

Un solo progetto e un solo Master PM00; linea A (metodo generale e PMDS, PM01) e linea B (motore e dashboard, PM02/PM03). Le roadmap possono distinguere prodotti e versioni indipendenti; l'aggregazione richiede denominatore e regola dichiarati. Le chat specialistiche non sono sinonimi di ruolo organizzativo. CT-ORG-01 deve dimostrare la rappresentabilità e distinguere copertura del lettore, avanzamento e stato accettativo. Nessuna riorganizzazione fisica o software è autorizzata dal presente documento.

## Testo integrale dell'addendum R3–R4

# PM01.03 — R3–R4 | Integrazioni candidate e proposta di chiusura
30 dicembre 2026. Addendum alle matrici R2.A e R2.B, non ratificato. Baseline A: [revisione di lavorazione D36 omessa]; non riacquisita. Nessuna modifica alle fonti ufficiali.

## 1. Integrazioni metodologiche da recepire in S09
| ID | Destinazione | Testo candidato |
|---|---|---|
| MET-32 | S05.F, S04.E | Conservare i checkpoint significativi e, quando utile, confrontarli per distinguere variazioni di perimetro, risultati, impedimenti e decisioni. Non imporre confronti periodici inutili. |
| ORG-20 | S05.A, Manuale | L'autonomia deriva dal mandato esplicito o da disposizioni generali vigenti applicabili al suo perimetro; non estende le facoltà riservate. |
| ORG-25 | S05.E | Le revisioni significative dei mandati sono rintracciabili con perimetro, autorità, decorrenza e riferimento alla disposizione precedente. |
| ORG-28 | Manuale, S05.G | Modelli organizzativi diversi possono coesistere per ambito, mantenendo chiare responsabilità, interfacce e autorità. |

## 2. Risoluzione proposta delle 16 coperture SD parziali
| ID | Disposizione candidata | Destinazione / verifica residua |
|---|---|---|
| SD05 | Configurazione esterna ammessa nel percorso legacy; non sostituisce implicitamente la dichiarazione nativa v0.2. | B5 dispatcher; C compatibilità |
| SD08 | Già esplicito in S05.F, Consolidamento ordinario: esiti significativi nella fonte competente, evitare aggiornamenti minuti. | Riclassificazione concettuale C, nessun controllo sintattico |
| SD14 | Catalogo semantico completo distinto dai predicati implementabili E2; dichiarare inclusioni ed esclusioni. | B5 manifesto; C relazioni |
| SD16 | Riferimenti qualificati interprogetto preservati; nessuna acquisizione o risoluzione esterna implicita. | B5; C riferimento esterno |
| SD26 | Stato ufficiale distinto da indicatori derivati; preservare aggregazioni v0.1, E6 avanzato rinviato. | C regressione e CT-ORG-01 |
| SD29 | Conservare decisioni superate e riferimenti storici; sostituzione parziale solo con ambito esplicito, automazione rinviata. | B5; C storico |
| SD30 | Decisioni articolate con identità o ambito esplicito; ratifica di una parte non implica ratifica delle altre. | B5; C pronunce |
| SD33 | Distinguere riferimento dichiarato, revisione acquisita e verificata; composizione avanzata rinviata. | B5 E5; C revisioni |
| SD35 | Baseline indipendenti per oggetto; nessuna equivalenza implicita tra revisioni o distribuzioni. | B5 E5; C revisioni |
| SD53 | Separare interprete, modello comune e proiezione; verificare indipendenza in futura implementazione. | PM02, non certificato |
| SD60 | Fixture con input, risultato semantico atteso, diagnostica e conseguenza sulla fotografia. | C1–C2, non ancora eseguite |
| SD64 | Conservare categoria originale e mapping esplicito; nessuna categoria obbligatoria aggiuntiva. | B5 inventario campi; C regressione |
| SD65 | Conservare fase facoltativa, inclusa observation, senza dedurre avanzamento. | B5 inventario; C regressione |
| SD66 | Conservare beneficio, rischio di esecuzione e impegno separati e facoltativi. | B5 inventario; C regressione |
| SD67 | Conservare responsabile e collaboratori distinti, senza inferire autorità. | B5 inventario; C regressione |
| SD68 | Configurazione acquisita e stato live distinti per fonte, revisione e tempo; non inferire stato live da Git. | B5 E5; C provenienza |

## 3. Risoluzione proposta delle 12 coperture V parziali
Codici nuovi candidati, non sostituiscono quelli v0.1. Ogni caso va incluso in C con risultato e severità attesi. Gli errori impediscono la promozione della fotografia; le criticità di divulgazione oscurano il perimetro interessato anche da cache.
| ID | Codice candidato | Severità | Regola |
|---|---|---|---|
| V01 | RECORD_INVALID | errore | Identità obbligatoria mancante nell'indice; indice obbligatorio indisponibile segue REQUIRED_SOURCE_UNAVAILABLE. |
| V05 | SECTION_MISSING / SECTION_AMBIGUOUS | errore | Nessuna scelta implicita; preservare controllo ancore v0.1. |
| V10 | REFERENCE_AMBIGUOUS | errore | Distinto da riferimento irrisolto. |
| V12 | FIELD_UNKNOWN | informazione | Conservare valore originale senza interpretarlo; non mascherare firma obbligatoria invalida. |
| V18 | CONDITION_TYPE_INVALID | errore | Predicato incompatibile con tipo del prerequisito. |
| V25 | AUTHORIZATION_UNKNOWN | avviso | Non equivale a concessione; non confondere con condizione generica ignota. |
| V26 | RECORD_INVALID | errore | Data e autorità obbligatorie per ratifica; deroga storica v0.1 circoscritta. |
| V27 | DECISION_SUPERSEDED_REFERENCE | avviso | Riferimento operativo a decisione superata; storico esplicito legittimo. |
| V28 | EVIDENCE_UNVERIFIABLE | avviso | Non trasformare evidenza non verificata in prova negativa. |
| V29 | DOCUMENTED_OBSERVED_DIVERGENCE | avviso | Conservare entrambi i fatti con provenienza; nessuna precedenza implicita. |
| V32 | DISCLOSURE_UNAUTHORIZED | critica | Lettura autorizzata non implica divulgazione; bloccare esposizione. |
| V34 | LINK_OUT_OF_SCOPE | avviso | Link ordinario non acquisito; tentativo di acquisizione fuori allowlist segue PATH_INVALID o controllo accesso; link riservato non esposto. |

## 4. Sette rinvii da mantenere espliciti
| ID | Motivazione e condizione di recupero |
|---|---|
| SD45, SD56 | Schede v0.1 preservate; profilo iniziale v0.2 limitato alle tabelle. Estensione solo con grammatica e fixture dedicate. |
| SD62, SD63 | E6 avanzato e proiezione sessioni rinviati; preservare semantica, consolidamenti e aggregazioni v0.1. |
| SD70 | E7 avanzato rinviato fino a definizione di regole, occorrenze e osservazioni. |
| V20, V21 | Controlli di ciclo consolidamento e sovrapposizione conteggio preservati nel percorso v0.1; applicazione avanzata v0.2 subordinata a E6. |

## 5. Raccordo e proposta di accettazione
Le matrici preliminari contengono 141 coperture concettuali, 32 parziali e 7 rinvii. Questo addendum assegna una disposizione a tutte le 32 parziali (4 MET/ORG, 16 SD, 12 V) e motiva i sette rinvii. Non riclassifica automaticamente le voci come coperte: soltanto SD08 ha riscontro diretto aggiuntivo in S05.F. Le altre richiedono recepimento, verifica o ratifica. I 141 giudizi precedenti non sono stati nuovamente sottoposti ad audit integrale.

Proposta a PM00: accettare la riconciliazione documentale come candidata, mantenere aperta la riserva fino al recepimento B5 e alle specifiche C; non subordinare la chiusura metodologica a implementazioni future esplicitamente rinviate. Conservare fonti originarie e matrici in archivio autorizzato dopo verifica di riservatezza. Nessuna pubblicazione autonoma.

Prossimo blocco B5: integrare questo addendum con il rapporto PM02, risolvere sovrapposizioni e definire perimetro iniziale. GPT-6.2 Sol Instant; escalation solo previa autorizzazione se emergono conflitti sostanziali non risolvibili per blocchi. Nessun test eseguito.
