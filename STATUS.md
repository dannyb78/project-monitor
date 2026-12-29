# Stato operativo — 29 dicembre 2026

## Checkpoint
| Campo | Valore |
|---|---|
| Data | 2026-12-29 |
| Versione applicativa | v0.6 sperimentale (milestone; verifica Pages aggiornata pendente) |
| Baseline applicativa | main 39a77521254997aff0157256549af46395ddf158 |
| Contratto sperimentale | [PMDS v0.1](https://github.com/dannyb78/project-monitor/blob/751dcea6749411aebf306661d313c538315664a3/docs/standards/pmds-v0.1.md) |
| Ultimo blocco | PM02.02 integrato; PM00.05 in corso |
| Prossimo punto di ripresa | Verifica portale Pages dopo PR #2, osservazione ordinaria sincronizzazione; poi coordinamento PM02.03 e PM03.01 |
| Criticità | Causa storica HTTP 403 ignota; riduzione non misurata su traffico reale prolungato; fallback senza Web Locks non atomico, nessun coordinamento fra dispositivi; priorità Issue non associate, leggibilità diagnostica; tracciabilità SD e catalogo V incompleti |
| Autorizzazioni pendenti | Mandati successivi separati; accesso privato escluso |

## Evidenze e contesto
- D10: squash PR #1 riuscito; precedente collaudo Pages con due progetti navigabili riferito positivo da Daniele, problema di sincronizzazione successivamente affrontato da PM02.02.
- D11: squash [PR #2](https://github.com/dannyb78/project-monitor/pull/2) autorizzato da Daniele e riuscito; head autorizzato bed89179fa2c03cee5ce1cb58eeb83568c64fbc4; al momento dell'integrazione il tree del merge coincide con quello del candidato. Branch temporaneo eliminato automaticamente.
- Otto suite automatiche PASS riferite da Daniele su Windows/Node.js v24.22.3 al commit d8d82a35be8bf284e5a1b9a8af77b60b7879ea43; nove prove browser PASS al commit 01c4df25dc97cd9881993d4aec97345c596f917d; successive modifiche documentali. Nessun check CI associato al candidato; PM00 non ha rieseguito i test.
- Simulazione per progetto: REST 48 → 22/ora (-54,17%); Raw Chords Viewer 36 → 6/ora e Project Monitor 72 → 12/ora (-83,33%). Non equivale a misura reale prolungata. Quattro avvisi HISTORICAL_DATE_UNKNOWN previsti dal contratto sperimentale.
- Due progetti: Project Monitor nativo e Chords Viewer legacy. Pubblicazione Pages autorizzata; esito del deploy aggiornato da verificare. Nessuna certificazione PMDS completa. Nessun intervento sui repository esterni.
- Consultare [roadmap](docs/roadmap.md), [decisioni](docs/decisions.md), [rapporto PM02.01](docs/piani/pm02.01-d.md) e [rapporto PM02.02](docs/piani/pm02.02.md).
