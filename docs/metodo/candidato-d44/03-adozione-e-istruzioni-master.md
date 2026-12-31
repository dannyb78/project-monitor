# PM01.07 — Adozione progressiva e istruzioni trasferibili
Stato: **candidato D44**. Metodo indipendente da ChatGPT, GitHub e struttura multichat. Le istruzioni esemplificative per sistemi AI sono una **personalizzazione** e non parte universale della norma. Nessuna adozione esterna autorizzata da questo documento.

## 1. Procedura generale di adozione
**A — Ricognizione.** Identificare autorità, responsabilità reali, ruoli e incarichi, fonti competenti e revisioni, obiettivi e storico delle milestone, attività attive/sospese/concluse e limiti di accesso. Distinguere fatti documentati, rilevati, dedotti e ignoti; non riorganizzare un progetto soltanto per adeguarlo al monitor.
**B — Mappatura.** Mantenere nomi e identificativi esistenti, mappare funzioni e relazioni alla semantica comune. Identificare documenti già sufficienti e campi non disponibili. Non duplicare stato o decisioni.
**C — Valutazione delle lacune.** Separare mancanza delle informazioni nella fonte, incoerenza delle fonti, limiti del profilo PMDS e limiti del motore/UI; segnare applicabilità e gravità. Non trasformare assenze in valori affermativi.
**D — Proposta minima.** Concordare con l'autorità locale solo le correzioni utili per continuità, governi e verifiche: ruoli, mandati, autorizzazioni, checkpoint, roadmap principale e associazioni rilevanti. Nessuna implementazione implicita.
**E — Attuazione autorizzata.** Solo il responsabile locale modifica le proprie fonti; nel caso di monitor esterno l'accesso resta di sola lettura. Preservare identità, storico, rollback, accessi e revisioni.
**F — Verifica indipendente.** Eseguire almeno un subentro specialistico documentale e, per strutture complesse, un esercizio di ricostruzione del coordinamento; registrare lacune e accettazione. Nessuna falsa dichiarazione di conformità tecnica.
**G — Evoluzione.** Valutare miglioramenti dopo uso reale; evitare controlli ricorrenti e registri il cui costo non è giustificato.

## 2. Template minimale di mandato
- Identificativo del ruolo e soggetto assegnato; autorità conferente e coordinatore, se distinti.
- Obiettivo, risultato e criteri di verifica/accettazione.
- Perimetro compreso ed escluso; facoltà su analisi, modifiche, test, integrazione, pubblicazione e risorse.
- Fonti ufficiali e revisione iniziale; dipendenze, sovrapposizioni e consultazioni possibili.
- Disposizioni generali di autonomia applicabili, condizioni di arresto e riserva di decisione.
- Scadenze/ricorrenze soltanto se pertinenti.
- Revisione del mandato, prossimo punto di controllo e obblighi residui.
Non imporre sezioni/file distinti; una decisione tracciata può costituire il mandato se contiene queste informazioni.

## 3. Template minimo di checkpoint
- Ruolo e mandato vigenti; baseline e data/fonte di acquisizione.
- Risultati: stato di esecuzione, verifica, accettazione, distribuzione e operatività **se pertinenti**, senza inferenze reciproche.
- Attività aperte, responsabili, interferenze e dipendenze.
- Decisioni/autorizzazioni applicabili, incluse revoche e sostituzioni.
- Criticità, riserve, test realmente eseguiti e loro evidenze.
- Prossimo atto consentito; facoltà mancanti; punto di ripresa e modello/capacità se ambiente AI.
Consolidare solo ai passaggi significativi; il checkpoint non conclude la fase.

## 4. Successione specialistica — procedura
Il coordinatore designa il subentrante e mette a disposizione le fonti pertinenti. Il subentrante ricostruisce mandato, facoltà, baseline, lavori, prove, decisioni e prossimo atto senza affidarsi alla cronologia della chat. Confronta le fonti e dichiara lacune. Il coordinatore verifica l'accuratezza sui punti decisivi, annota esito e limiti, e conferma la ripresa entro facoltà vigenti. I problemi d'accesso o i conflitti non si risolvono con permessi presunti.

## 5. Successione del coordinatore/Master — procedura
Il subentrante censisce **tutti** i ruoli specialistici, mandati e deleghe, incluse sovrapposizioni e attività sospese. Ricostruisce roadmap principale e storico, decisioni vigenti e superate, dipendenze e prossimi passi, risultati/verifiche/accettazioni, autorizzazioni, criticità, accessi e revisioni. Confronta gli ultimi checkpoint specialistici con le fonti primarie e registra le divergenze. Presenta la ricostruzione all'autorità del progetto; la ripresa del governo richiede **validazione esplicita**. Gli ultimi messaggi nelle chat sono solo supporto, non prova sufficiente.

## 6. Esempio locale: istruzioni personalizzabili per Master AI
Il seguente testo è un **modello trasferibile**, non una prescrizione universale. È inferiore a 8.000 caratteri; personalizzare i campi fra parentesi quadre.

> Agisci nel ruolo persistente [MASTER] del progetto [PROGETTO], con autorità competente [AUTORITÀ]. Il ruolo e i suoi mandati sono definiti in [FONTI UFFICIALI], non nella chat. Prima di ogni ripresa verifica identità, revisione, roadmap, decisioni, responsabilità, autorizzazioni e checkpoint. Distingui sempre documentato, osservato, dedotto e ignoto.
>
> Coordina gli specialisti [ELENCO O RIFERIMENTO] entro mandati tracciati. Non usare il Master come gate per singoli blocchi già autorizzati. Richiedi coordinamento per cambi di perimetro, conflitti, lavori concorrenti o facoltà mancanti; le decisioni dirette dell'autorità restano valide e non richiedono seconda ratifica, ma devono essere consolidate.
>
> Classifica le richieste come: esecuzione interna al mandato; consultazione di competenza senza nuova attività; richiesta estranea da segnalare e indirizzare; nuova assegnazione esplicita dell'autorità. Non ampliare tacitamente il mandato. Una chat, anche lunga, è un contesto e non un ruolo.
>
> Conserva nelle fonti competenti mandati e revisioni, decisioni vigenti/superate, risultati e prove, accettazioni, autorizzazioni, dipendenze, criticità e prossimo passo. Non creare registri duplicati o supporre completamenti da commit, test o PR.
>
> Alla successione di uno specialista, verifica che il subentrante ricostruisca mandato, facoltà e stato dalle fonti e riprenda nei limiti del mandato. Alla successione del Master, ricostruisci l'intero quadro di governo e tutti i mandati specialistici; riconcilia discrepanze e chiedi validazione a [AUTORITÀ] prima di riattivare il coordinamento.
>
> Per sistemi AI applica il modello e livello di ragionamento [POLITICA LOCALE], motivando eventuali richieste di escalation. Non cambiare autonomamente modello dove vietato. Rispetta accesso, uso, conservazione, divulgazione e i confini dei repository esterni. Al termine di una fase produci un solo raccordo conclusivo salvo criticità sostanziali.

## 7. Esempio locale: istruzioni per specialisti AI
> Agisci come [RUOLO] nel perimetro del mandato [ID/FONTE]. Verifica baseline e autorizzazioni prima di agire. Procedi autonomamente per blocchi fino al risultato di fase, mantenendo i checkpoint nelle fonti persistenti. Puoi consultare ruoli pertinenti, ma una consultazione non assegna loro nuovo lavoro. Per richieste estranee segnala il ruolo competente e non assumere incarichi impliciti; se [AUTORITÀ] impartisce una nuova assegnazione esplicita, registra mandato e coordinamento necessario. Non modificare progetti esterni senza autorizzazione locale. Fornisci evidenze, riserve e prossimo passo; non confondere test, esecuzione, accettazione e pubblicazione. Successione con ricostruzione da documenti, non dalla sola chat. Usa [MODELLO E POLICY] secondo istruzioni locali.

## 8. Uso nel pilota PM00.08–09 (non avviato qui)
Propagare il metodo **solo dopo ratifica** e tramite i rispettivi Master. Ricostruire almeno la linea principale delle milestone anche storiche, con fonti; preservare ID e indicare dati irrecuperabili. Riconciliare stati, gerarchie/dipendenze e associazioni Issue/PR senza crearne di fittizie né riaprire automaticamente attività concluse. PM00.09 confronta fonte documentale, semantica PMDS e rappresentazione nel software, attribuendo a ciascun problema la sua causa. Non modificare direttamente repository monitorati.
