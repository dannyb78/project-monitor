# Roadmap Project Monitor

## Versioni
- v0.1–v0.3.1: prototipi grafici e roadmap gerarchica, realizzati.
- v0.4.1: sincronizzazione e diagnostica, implementate.
- v0.4.2: fondazione multiprogetto, implementata; collaudo browser e Pages pendente.
- v0.5: standard documentale, contratto preliminare e istruzioni per i Master.
- v0.6: motore generalizzato, acquisizione dinamica di gerarchie e relazioni, automonitoraggio come secondo caso reale.
- v0.7: integrazione Home Assistant, subordinata a compatibilità e autorizzazione.
- v0.8: audit documentale e panoramica aggregata.
- v0.9: consolidamento e regressioni.
- v1.0: prima release stabile e riutilizzabile.

## Sequenza operativa iniziale
| ID | Attività | Dipendenza | Modello |
|---|---|---|---|
| PM00.01 | Istruzioni generali | — | Instant |
| PM00.02 | Consolidamento mandato e roadmap | PM00.01 | Instant |
| PM00.03 | Collaudo online v0.4.2 | PM00.02 | Instant |
| PM01.01 | Contratto documentale preliminare | PM00.03 | Instant |
| PM00.04 | Adeguamento documentazione propria | PM01.01 | Instant |
| PM02.01 | Automonitoraggio | PM00.04 | Medium o Instant per blocchi |
| PM00.05 | Collaudo multiprogetto | PM02.01 | Instant |

Nessuna attività implica modifiche autonome ai repository esterni monitorati. Gli stati operativi sono in STATUS.md. L'automonitoraggio deve usare il contratto comune, evitando un secondo adattatore rigido.
