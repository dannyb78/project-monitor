# Project Monitor — v0.4.2
Portale statico di monitoraggio GitHub in sola lettura. Candidato PM02.01.C1 (non pubblicato): Chords Viewer (dannyb78/accordi) e Project Monitor (automonitoraggio di main mediante PMDS generico). Nessun cambiamento ai repository monitorati.

## Avvio e pubblicazione
- Da questa cartella: python -m http.server 8000, quindi aprire http://localhost:8000/.
- Test senza dipendenze: `node tests/regression.mjs`, `node tests/pmds.mjs`, `node tests/pmds-sync.mjs`, `node tests/pmds-dashboard.mjs`.
- Repository di distribuzione indipendente: dannyb78/project-monitor, branch main, GitHub Pages da main / (root); .nojekyll incluso. Non richiede una pipeline di build, token, server applicativo o servizi esterni.
- Il sito è pubblico. Registrare esclusivamente repository e fonti pubblici. Non includere token, dati privati o file del repertorio.

## Aggiungere un progetto
Inserire un file di configurazione in projects/, registrarlo in config/projects.json e implementare o riusare un adattatore autorizzato nel registro di core/bootstrap.js. Lo snapshot iniziale è facoltativo; se presente deve appartenere al repository indicato. Nel candidato, il secondo progetto reale riusa l’adattatore generico PMDS; per altri repository PMDS si aggiunge una configurazione compatibile. Le sezioni e le eccezioni storiche sono dichiarative. La selezione del progetto ricarica la pagina e sincronizza soltanto quello selezionato.

## Stato
La versione pubblicata di riferimento rimane v0.4.2; il candidato non implica accettazione o pubblicazione. v0.4.2 separa il portale, il lettore GitHub, la sincronizzazione, la persistenza e l'adattatore Chords Viewer. Il grafo conserva relazioni curate. La base incorporata è pubblica e il commit è indicato nell'interfaccia. Le liste Issue/PR sono acquisite separatamente. La sincronizzazione segue le fonti effettive; i ritardi documentali sono ammessi. I test sono automatici con DOM e rete simulati; un collaudo funzionale preliminare su Pages è stato riferito positivo da Daniele; verifiche browser dettagliate e log CI non sono stati rieseguiti da PM00.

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
