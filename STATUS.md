# Stato operativo — 29 dicembre 2026

## Checkpoint
| Campo | Valore |
|---|---|
| Data | 2026-12-29 |
| Versione applicativa | v0.6 sperimentale (milestone; collaudo Pages pendente) |
| Baseline applicativa | main 99082b33db1f31ffe9bc33c030de130d1573549f |
| Contratto sperimentale | [PMDS v0.1](https://github.com/dannyb78/project-monitor/blob/751dcea6749411aebf306661d313c538315664a3/docs/standards/pmds-v0.1.md) |
| Ultimo blocco | PM02.01 integrato; PM00.05 in corso |
| Prossimo punto di ripresa | Verifica deploy e collaudo Pages dei due progetti; poi PM02.02 |
| Criticità | HTTP 403 causa ignota, priorità Issue non associate, leggibilità diagnostica; tracciabilità SD e catalogo V incompleti |
| Autorizzazioni pendenti | Mandati correttivi separati; accesso privato escluso |

## Evidenze e contesto
- D10: squash PR #1 autorizzato da Daniele e riuscito. Head autorizzato 3929fab941e7da70c86018c44c012e13a11eac6b.
- Quattro suite positive secondo rapporto PM02; browser locale positivo riferito da Daniele. Nessun check CI associato all'head nella verifica precedente; test non rieseguiti da PM00.
- Due progetti configurati in main: Project Monitor nativo e Chords Viewer legacy. Pubblicazione autorizzata, esito deploy da verificare. Nessuna certificazione PMDS completa.
- Consultare [roadmap](docs/roadmap.md), [decisioni](docs/decisions.md) e [rapporto PM02](docs/piani/pm02.01-d.md).
