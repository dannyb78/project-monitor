# Project Monitor — v0.6 sperimentale
Portale statico di monitoraggio GitHub in sola lettura. Configurazione multiprogetto: Chords Viewer (dannyb78/accordi) e Project Monitor (automonitoraggio di main mediante PMDS generico). Nessun cambiamento ai repository monitorati.

## Finalità
Due prodotti complementari: metodo generale di gestione dei progetti, indipendente da piattaforme e collaboratori, e strumento informatico di governo. Il portale non sostituisce la gestione operativa. [Piano evolutivo](docs/piani/evoluzione-metodo.md).

## Avvio e pubblicazione
- Da questa cartella: python -m http.server 8000, quindi aprire http://localhost:8000/.
- Test senza dipendenze: `node tests/regression.mjs`, `node tests/pmds.mjs`, `node tests/pmds-sync.mjs`, `node tests/pmds-dashboard.mjs`, `node tests/sync-diagnostics.mjs`, `node tests/sync-freshness.mjs`, `node tests/sync-cache.mjs`, `node tests/sync-concurrency.mjs`.
- Repository di distribuzione indipendente: dannyb78/project-monitor, branch main, GitHub Pages da main / (root); .nojekyll incluso. Non richiede una pipeline di build, token, server applicativo o servizi esterni.
- Il sito è pubblico. Registrare esclusivamente repository e fonti pubblici. Non includere token, dati privati o file del repertorio.

## Aggiungere un progetto
Inserire un file di configurazione in projects/, registrarlo in config/projects.json e implementare o riusare un adattatore autorizzato nel registro di core/bootstrap.js. Lo snapshot iniziale è facoltativo; se presente deve appartenere al repository indicato. Il secondo progetto reale riusa l’adattatore generico PMDS; per altri repository PMDS si aggiunge una configurazione compatibile. Le sezioni e le eccezioni storiche sono dichiarative. La selezione del progetto ricarica la pagina e sincronizza soltanto quello selezionato.

## Stato
PM02.01 e PM02.02 integrate con riserve non bloccanti; collaudo Pages della sincronizzazione aggiornata positivo secondo Daniele (7/7); PM00.05 accettata con riserve. PM02.02 introduce riuso della cache fresca, controllo SHA ogni 5 minuti, Issue/PR ogni 15 minuti, cooldown manuale di 60 secondi e coordinamento Web Locks nello stesso origin. I risultati e i limiti sono nel [rapporto PM02.02](docs/piani/pm02.02.md). Nessuna certificazione PMDS completa. v0.4.2 separa il portale, il lettore GitHub, la sincronizzazione, la persistenza e l'adattatore Chords Viewer. Il grafo conserva relazioni curate. La base incorporata è pubblica e il commit è indicato nell'interfaccia. Le liste Issue/PR sono acquisite separatamente. La sincronizzazione segue le fonti effettive; i ritardi documentali sono ammessi. I test sono automatici con DOM e rete simulati; un collaudo funzionale preliminare su Pages è stato riferito positivo da Daniele; verifiche browser dettagliate e log CI non sono stati rieseguiti da PM00.

## Standard documentale
| Campo | Valore |
|---|---|
| Identificativo progetto | project-monitor |
| Standard | PMDS |
| Versione standard | 0.1 |
| Lingua | it |

Adozione sperimentale, non certificata: [contratto versionato](https://github.com/dannyb78/project-monitor/blob/751dcea6749411aebf306661d313c538315664a3/docs/standards/pmds-v0.1.md) e [istruzioni locali](docs/standard_documentale.md).

## Fonti ufficiali
| Ruolo | Documento | Namespace |
|---|---|---|
| Stato operativo | [STATUS](STATUS.md) | default |
| Roadmap | [Roadmap](docs/roadmap.md) | default |
| Decisioni | [Decisioni](docs/decisions.md) | default |
| Istruzioni | [AGENTS](AGENTS.md) | default |
| Architettura | [Architettura](docs/architecture.md) | default |

## PM03 D43 — candidato dashboard v0.8 (non pubblicato)
Il [mandato PM03](docs/piani/pm03-d43.md) è in esecuzione nel branch `pm03/d43-dashboard-v08`, [PR #6](https://github.com/dannyb78/project-monitor/pull/6) in bozza. Include panoramica pubblica da snapshot validati e con data esplicita, fronti aperti indipendenti dai filtri, decisioni tipizzate, diagnostica graduata e favicon SVG. Nessuna migrazione PMDS v0.2, né sincronizzazione multiprogetto live implicita.

Per collaudo del candidato senza modificare Pages: `git clone --branch pm03/d43-dashboard-v08 https://github.com/dannyb78/project-monitor.git`, `cd project-monitor`, `python -m http.server 8000`, poi aprire `http://localhost:8000/`. Usare un server statico locale, non `file://`. Il pilota Home Assistant richiede l'ambiente privato preesistente, non viene incluso nel portale pubblico.
