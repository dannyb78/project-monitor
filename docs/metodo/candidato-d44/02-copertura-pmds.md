# PM01.06 — Copertura PMDS e proposta di rappresentabilità
Stato: valutazione candidata D44; nessuna modifica al contratto PMDS v0.2 ratificato. Baseline 880458f371e31362870ee557769334234d0bcf5b.

## 1. Livelli da non confondere
- Metodo organizzativo: definisce comportamento, autorità e verifiche.
- PMDS v0.1: formato operativo sperimentale; resta invariato.
- PMDS v0.2, profilo markdown-git/1: specifica ratificata; supporto di lettore solo per capacità dichiarate/verificate, non automaticamente generale.
- Project Monitor: acquisisce e visualizza informazioni nei limiti della versione e delle fonti. Una scheda UI non è norma o accettazione.
La successiva modifica dello standard, se necessaria, è versionata, compatibile e richiede ratifica separata. Il mandato D44 non autorizza migrazione o sviluppo software.

## 2. Matrice di rappresentabilità
Legenda: **S** semantica già rappresentabile con contratti esistenti, **P** copertura parziale o solo narrativa, **N** capacità di prima classe non formalizzata, **R** funzionalità tecniche rinviate; non equivalgono a conformità del lettore.
| Esigenza D44 | PMDS già disponibile | Limite | Valutazione |
|---|---|---|---|
| Identità progetto, fonti e versioni | N0.IDENTITY / N0.SOURCES, E1, E5 limitata | Fonti dichiarate non garantiscono accesso o verifica | S/P |
| Milestone storiche/correnti/future | N0.ELEMENTS/HIERARCHY e stati di avanzamento | Il tempo e la condizione di milestone sono distinti; nessun calcolo universale | S |
| In corso, in revisione, pianificato, sospeso, concluso | Stati N0 | Bloccato/da programmare/in valutazione richiedono distinzione fra operatività, stato e vocabolari locali | P |
| Accettazione, autorizzazione, distribuzione | N0 e pronunce E4 parziali | Ambito/revisione e autorità non sempre rappresentati come atti qualificati | P |
| Ruolo persistente distinto dalla chat | N0.RESPONSIBILITY e sorgenti testuali | Non esiste entità semantica autonoma di ruolo/assegnazione/successione nel profilo iniziale | N |
| Mandato, facoltà, modifiche del perimetro | N0.SOURCES, E2/E4/E5 parziali, documenti richiamati | I limiti delle facoltà non hanno grammatica machine-readable completa | P/N |
| Consultazione vs incarico vs esecuzione | Evidenza/decisione e documenti narrativi | Classificazione della richiesta non è evento tipizzato | N |
| Successione specialistica | checkpoint, fonti, provenienza, revisioni | Verifica di ricostruzione e competenza del coordinatore non tipizzata | P/N |
| Successione Master | medesime fonti, E2, checkpoint | Non è definita una prova complessiva con validazione dell'autorità | P/N |
| Decisioni vigenti/superate e sovrapposizioni | N0.DECISIONS, supersedes, E4 qualificata limitata | Revisioni, condizioni e sovrapposizioni possono risultare parziali | P |
| Relazioni, Issue/PR molti-a-molti | N0, E2 limitata, E9 | Associazione documentata non è prova di lavoro/accettazione; Issue/PR private non sempre acquisite | P |
| Confronto checkpoint e ricostruzione | N0.CHECKPOINT, E5 parziale, MET-32 | Audit e confronto multipunto non standardizzati | P |
| Aggregazione/ricorrenza/obblighi residui | E6/E7/E8 principi | Motori avanzati rinviati nel profilo ratificato | R |
| Controllo accesso, uso, divulgazione | N0/E10 principi e policy lettore | Un manifesto non è un ACL; revoca e sicurezza dipendono dall'ambiente | P/R |
| Esito prova di subentro indipendente | evidenze e checkpoint | Assente tipo universale di prova con validazione specifica | N |

## 3. Stato e interpretazione senza deduzioni
Lo **stato di avanzamento** (proposed, planned, in_progress, in_review, completed, suspended, cancelled, superseded) resta indipendente da **operatività** (clear, at_risk, blocked, unknown), **accettazione**, **autorizzazione** e **distribuzione**. In valutazione può essere in_review quando il progetto lo dichiara, non per semplice interpretazione testuale. Da programmare e pianificato non sono sinonimi universali: il progetto può conservarne l'espressione locale o proporre una mappatura verificata. Non determinabile non equivale a nessuno.
Una milestone completata non prova da sola la ratifica/accettazione di tutte le attività discendenti. Una Issue o PR aperta su lavoro storico non riapre automaticamente la milestone. La linea principale storica va ricostruita dove documentata, mantenendo identificativi e l'incertezza sulle lacune non ricostruibili.

## 4. Minimo documentale utilizzabile senza modifica contrattuale
Prima di estendere PMDS si possono dichiarare nei documenti già competenti:
1. Identità e finalità del ruolo, organizzazione, autorità e relazioni;
2. Mandato vigente, facoltà e richieste esplicitamente escluse, con revisione;
3. Roadmap, decisioni, checkpoint, fonti e revisioni, senza nuove tabelle obbligatorie;
4. Registro delle variazioni significative dove già si annotano le decisioni, evitando duplicati;
5. Esito puntuale dell'audit di subentro come evidenza, senza dedurne conformità machine.
Le informazioni possono essere distribuite o riunite in un documento solo, purché le competenze delle fonti siano chiare. Il monitor non deve interpretare testo libero come autorizzazione.

## 5. Minimo delta normativo da proporre, NON adottato
Se i piloti dimostreranno una reale necessità di interrogazione automatica, predisporre un **profilo opzionale di continuità e mandato**, versionato successivamente, senza forzare nuovi tipi universali:
- Riferimento a un ruolo persistente e alla funzione svolta, con identificatore locale conservato;
- Mandato/revisione, autorità conferente, ambito, facoltà consentite e azioni riservate, decorrenza e stato del mandato;
- Collegamento alla fonte competente per decisioni e alla relazione coordinatore-specialista, senza creare gerarchie fittizie;
- Successione con categoria specialista/coordinatore, fonti e baseline consultate, risultati di confronto, lacune, validatore e pronuncia esplicita;
- Evidenza di classificazione richiesta se pertinente, non obbligatoria per ogni messaggio;
- Diagnostica di ambito/versione/accesso e conflitto, con provenienza; nessuna deduzione automatica che una fonte accessibile sia valida o completa.
Prima della ratifica definire necessità, cardinalità, esempi positivi/negativi, transizioni, privacy, compatibilità, manifesti e oracoli. Per modelli essenziali, preferire una scheda in testo e audit manuale. Non modificare campi N0/E1/E2/E4/E5/E9 ratificati per accomodare nuovi concetti senza versione.

## 6. Criteri di prova di rappresentabilità
1. Un progetto con un solo operatore e uno con specialisti multipli producono entrambi un mandato ricostruibile.
2. Un nuovo soggetto ricostruisce il mandato specialistico senza chat pregressa, con evidenze e differenze rispetto a fonti primarie.
3. Un nuovo coordinatore ricostruisce tutte le linee e sottopone il quadro alla validazione dell'autorità.
4. Una richiesta fuori perimetro non genera una nuova attività né nuova facoltà.
5. Una nuova assegnazione esplicita modifica solo le facoltà indicate e conserva lo storico.
6. Issue/PR, test e commit non generano accettazione né completamento.
7. Un lettore che non supporta la nuova rappresentazione dichiara la capacità non supportata, senza inventare esiti.
**Esito:** principi rappresentabili documentalmente con strumenti attuali; copertura machine della successione e dei mandati qualificati incompleta. Nessun test automatico o reale di successione eseguito in PM01.05–07.
