# Project Monitor — v0.8 candidata
Portale statico di monitoraggio GitHub in sola lettura. Configurazione multiprogetto: Chords Viewer (dannyb78/accordi) e Project Monitor (automonitoraggio di main mediante PMDS generico). Nessun cambiamento ai repository monitorati.

## Finalità
Tre livelli complementari (D44): metodo organizzativo indipendente da piattaforme e collaboratori, standard documentale PMDS, applicazione di monitoraggio. D48 stabilisce la priorità strategica del metodo e dello standard informativo: patrimonio riutilizzabile anche indipendentemente dal software. La dashboard è uno strumento personale secondario di osservazione, diagnostica e supporto decisionale, non di governo o orchestrazione. [Indirizzo D48](docs/piani/pm00-d48.md). Il portale non sostituisce la gestione operativa. [Piano evolutivo](docs/piani/evoluzione-metodo.md).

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

## PM03 D43 — dashboard v0.8 candidata
[PR #6](https://github.com/dannyb78/project-monitor/pull/6) integrata in main; pubblicazione e deploy Pages verificati; risultato PM03.01–04 ratificato da Daniele con riserve; checkpoint stabile. Panoramica del singolo progetto, fronti aperti, decisioni, diagnostica graduata e favicon SVG. PMDS v0.1 operativo, v0.2 opt-in. Panoramica globale rinviata. Il servizio privato acquisisce soltanto documenti. [Rapporto D43](docs/piani/pm03-d43.md).

## Priorità vigente — D44
Sviluppo applicativo sospeso al checkpoint D43. Priorità assoluta al metodo, al contratto e alle istruzioni trasferibili; seguono propagazione, riconciliazione documentale e validazione sui progetti reali, poi ripresa software. [Decisione e mandato PM01](docs/piani/pm01-d44.md).

## Metodo ratificato — D45
[Metodo D44](docs/metodo/candidato-d44/01-metodo-organizzativo.md) ratificato con riserve; la denominazione storica candidato non annulla D45. [Adozione](docs/piani/pm00.08-d45.md) in corso, PMDS invariato, sviluppo applicativo sospeso.

[D46 — ricostruibilità delle autorizzazioni vigenti](docs/piani/pm00.08-d46.md): mitigazione RA08 durante adozione e validazione.

## D51 — Metodo e semantica sperimentali vigenti
[Metodo](docs/metodo/candidato-d50/01-metodo.md), [semantica](docs/metodo/candidato-d50/02-semantica.md), [profili e istruzioni](docs/metodo/candidato-d50/03-profili-istruzioni.md) ratificati sperimentalmente con riserve. Le intestazioni storiche candidato non annullano D51. [Adozione PM00.10](docs/piani/pm00.10-d51.md). PMDS vigente invariato; software sospeso.
