# Architettura v0.4.2
Il registro config/projects.json rimanda alle configurazioni JSON di projects/. Una configurazione contiene id stabile, nome, repository pubblico owner/name, branch, ID adattatore, elenco fonti con id/label/path, percorso dello snapshot opzionale. L'ID selezionato è nella query string ?project=; un solo progetto viene caricato per pagina. Un nuovo progetto reale non è ancora registrato.

core/bootstrap.js verifica il registro, carica la configurazione e sceglie l'adattatore da una lista esplicita di moduli fidati. core/github.js effettua GET pubbliche, paginazione delle liste e doppia verifica dello SHA. I documenti sono letti sullo stesso commit. Le liste GitHub sono non atomiche. core/model.js valida snapshot e modello; core/sync.js coordina acquisizione, interpretazione, ultima fotografia valida, diagnostica e tentativi automatici a pagina visibile ogni 5 minuti. core/storage.js isola cache e log per progetto, repository, branch e adattatore e condivide il limite di attesa GitHub nello stesso origin. Non coordina richieste simultanee tra schede o dispositivi; un coordinatore più sofisticato è rinviato.

Un adattatore esporta interpret(snapshot, project). Restituisce modello comune con records Map (id/name/state/url), nodes ([id,name,tipo,stato,url,x,y]), edges ([da,a,relazione]), milestones, children (gerarchia), evidence, blockers, issues, prs, priorities, warnings, groups (Set di nodi per grafo), defaultGroup, defaultSelection, release e phase. L'adattatore non usa DOM o rete. ui/dashboard.js rende grafo, roadmap, backlog, PR e fonti sul modello; ui/styles.css preserva l'aspetto precedente. Le relazioni di Chords Viewer sono per ora selezionate e curate; non si promette scoperta generica delle strutture.

## Decisioni
- Statico, nessun framework o build obbligatoria. HTML suddiviso in risorse relative, adatto a Pages e a un server HTTP locale; non più un HTML apribile direttamente da file://.
- Nessun token o scrittura GitHub nel client. Nessun dato di progetto privato.
- Non si interviene sugli stati a mano: ogni stato deriva dalle evidenze riconosciute. Una PR correlata non equivale a conclusione.
- Secondo progetto reale, estrazione generalizzata, aggregazione e coordinamento inter-tab rinviati.
- Test con sorgenti pubbliche acquisite e modello sintetico indipendente, richieste e DOM simulati; non equivalgono a collaudo nel browser.

## Evoluzione autorizzata per la sperimentazione
D05–D09 anticipano il secondo caso reale (Project Monitor nativo PMDS). La descrizione precedente è la baseline v0.4.2, non la nuova architettura implementata. PM02 dovrà definire acquisizione di fonti e deleghe, chiavi qualificate, mapping delle dimensioni indipendenti e compatibilità con il modello UI, preservando la sincronizzazione e l'adattatore Chords Viewer. Nessuna modifica applicativa in PM00.04. Accesso privato escluso dal perimetro del portale pubblico.

## Checkpoint sperimentale v0.6
PM02.01 integra l'interprete nativo PMDS e Project Monitor come secondo progetto reale, preservando il legacy Chords Viewer. PM02.02 introduce verifica SHA ogni 5 minuti, riuso documenti a SHA e configurazione invariati, liste Issue e PR con freschezza indipendente di 15 minuti, cache fresca all'apertura/cambio progetto e limite minimo manuale di 60 secondi per progetto. Web Locks serializza acquisizioni nello stesso origin; fallback lease non atomico, nessun coordinamento tra dispositivi. Conservata l'ultima fotografia valida, con diagnostica e backoff condiviso. La descrizione v0.4.2 sopra è storica. Per contratti, test, riserve e limiti consultare [PM02.01](piani/pm02.01-d.md) e [PM02.02](piani/pm02.02.md).
