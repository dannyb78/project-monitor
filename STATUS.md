# Stato operativo — 30 dicembre 2026

## Checkpoint
| Campo | Valore |
|---|---|
| Data | 2026-12-30 |
| Versione applicativa | v0.6 sperimentale (milestone; collaudo Pages positivo) |
| Baseline applicativa | main 39a77521254997aff0157256549af46395ddf158 |
| Contratto sperimentale | [PMDS v0.1](https://github.com/dannyb78/project-monitor/blob/751dcea6749411aebf306661d313c538315664a3/docs/standards/pmds-v0.1.md) |
| Ultimo blocco | PM01.02 accettato con riserve D23–D24; PM00.06 A–B accettati; candidato C–D preparato; E accettato con riserve; F accettato con riserve (D28) |
| Prossimo punto di ripresa | D29: verifiche mirate positive, mergeabilità da chiarire; autorizzazione integrazione pendente; trasmissione mandato PM01.03; PM02.04.A invariata; PM02.03 sospesa |
| Criticità | Causa storica HTTP 403 ignota; riduzione non misurata su traffico reale prolungato; fallback senza Web Locks non atomico, nessun coordinamento fra dispositivi; priorità Issue non associate, leggibilità diagnostica; tracciabilità SD e catalogo V incompleti |
| Autorizzazioni pendenti | Integrazione del candidato PM00.06, ratifica definitiva, implementazione v0.2, PM02.04.B–D e adeguamenti esterni non autorizzati |

## Evidenze e contesto
- D10: squash PR #1 riuscito; precedente collaudo Pages con due progetti navigabili riferito positivo da Daniele, problema di sincronizzazione successivamente affrontato da PM02.02.
- D11: squash [PR #2](https://github.com/dannyb78/project-monitor/pull/2) autorizzato da Daniele e riuscito; head autorizzato bed89179fa2c03cee5ce1cb58eeb83568c64fbc4; al momento dell'integrazione il tree del merge coincide con quello del candidato. Branch temporaneo eliminato automaticamente.
- Otto suite automatiche PASS riferite da Daniele su Windows/Node.js v24.22.3 al commit d8d82a35be8bf284e5a1b9a8af77b60b7879ea43; nove prove browser PASS al commit 01c4df25dc97cd9881993d4aec97345c596f917d; successive modifiche documentali. Nessun check CI associato al candidato; PM00 non ha rieseguito i test.
- Simulazione per progetto: REST 48 → 22/ora (-54,17%); Raw Chords Viewer 36 → 6/ora e Project Monitor 72 → 12/ora (-83,33%). Non equivale a misura reale prolungata. Quattro avvisi HISTORICAL_DATE_UNKNOWN previsti dal contratto sperimentale.
- Due progetti: Project Monitor nativo e Chords Viewer legacy. [Deploy Pages](https://github.com/dannyb78/project-monitor/actions/runs/52589151629) riuscito sul commit c10bb379de22939672a4dc188039e2b00503ebfd; collaudo utente 7/7 positivo. Nessuna certificazione PMDS completa. Nessun intervento sui repository esterni.
- D12: Daniele conferma il 29 dicembre 2026 tutte le sette prove Pages: intestazione v0.6, navigazione dei due progetti, manuale, riuso cache, diagnostica richieste, PM02.02 completata in roadmap, nessuna nuova anomalia. Esiti riferiti, non rieseguiti da PM00. Riserve residue invariate.
- Consultare [roadmap](docs/roadmap.md), [decisioni](docs/decisions.md), [rapporto PM02.01](docs/piani/pm02.01-d.md) e [rapporto PM02.02](docs/piani/pm02.02.md).

- D13–D22: metodo generale indipendente da piattaforme e collaboratori, Project Monitor strumento di governo; consultazioni anticipate e adozione iterativa. [Piano evolutivo](docs/piani/evoluzione-metodo.md). Nessun cambiamento applicativo.

- D23–D27: candidato S09 acquisito, 12 documenti; tracciabilità MET/ORG/SD non certificata, S01–S02 integrali mancanti. Archivio integrale non pubblicato per prudenza (riferimenti a fonti private). [Audit e proposta](docs/piani/pm00.06-ab.md).
