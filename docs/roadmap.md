# Roadmap Project Monitor

Fonte primaria dello stato di avanzamento. Identificativi univoci nel namespace default; le evidenze e le informazioni operative del checkpoint non ridefiniscono i record. Versioni future rappresentano milestone, non release pubblicate.

## Record roadmap

| ID | Titolo | Tipo | Stato | Genitore | Dipende da | Responsabile | Priorità | Accettazione | Evidenza |
|---|---|---|---|---|---|---|---|---|---|
| v0.1-v0.3.1 | Prototipi grafici e roadmap gerarchica | milestone | completed | — | Non determinabile | PM00 | Non determinabile | unknown | [Roadmap precedente](https://github.com/dannyb78/project-monitor/blob/9c6ec1bfecd21ef4bac157dfa16897d55eabfd0d/docs/roadmap.md) |
| v0.4.1 | Sincronizzazione e diagnostica | milestone | completed | — | v0.1-v0.3.1 | PM00 | Non determinabile | unknown | Roadmap storica |
| v0.4.2 | Fondazione multiprogetto | milestone | completed | — | v0.4.1 | PM00 | Non determinabile | unknown | [Architettura v0.4.2](architecture.md) |
| PM00.01 | Istruzioni generali | task | completed | v0.4.2 | Nessuno | PM00 | Non determinabile | accepted | [Registro decisioni](decisions.md) |
| PM00.02 | Consolidamento mandato e roadmap | task | completed | v0.4.2 | PM00.01 | PM00 | Non determinabile | unknown | [Commit documentale](https://github.com/dannyb78/project-monitor/commit/6216f1dcd76a4d8f530d4b1cde8dcdaf820ba006) |
| PM00.03 | Collaudo funzionale preliminare v0.4.2 | task | completed | v0.4.2 | PM00.02 | PM00 | Non determinabile | unknown | [Resoconto del collaudo](https://github.com/dannyb78/project-monitor/commit/9c6ec1bfecd21ef4bac157dfa16897d55eabfd0d) |
| v0.5 | Standard documentale sperimentale | milestone | in_progress | — | v0.4.2 | PM01 | Non determinabile | pending | [PMDS v0.1](standards/pmds-v0.1.md) |
| PM01.01 | Contratto documentale preliminare | task | completed | v0.5 | PM00.03 | PM01 | Non determinabile | accepted | [Rapporto A–I](piani/pm01.01.md) |
| PM00.04 | Consolidamento sperimentale e documentazione propria | task | completed | v0.5 | PM01.01 | PM00 | Non determinabile | accepted | [Standard locale](standard_documentale.md) |
| v0.6 | Motore generalizzato e automonitoraggio | milestone | in_progress | — | PM00.04 | PM02 | Non determinabile | not_submitted | [Registro decisioni](decisions.md) |
| PM02.01 | Interprete generico e automonitoraggio | task | completed | v0.6 | PM00.04 | PM02 | high | accepted_with_reservations | [Rapporto](piani/pm02.01-d.md) |
| PM00.05 | Collaudo multiprogetto e valutazione sperimentale | task | in_progress | v0.6 | PM02.01 | PM00 | Non determinabile | pending | [Criteri PM02](standards/pm02-specifiche.md) |
| PM02.02 | Affidabilità e ottimizzazione della sincronizzazione | task | completed | v0.6 | PM02.01 | PM02 | high | accepted_with_reservations | [Rapporto](piani/pm02.02.md) |
| PM02.03 | Associazione esplicita priorità e Issue | task | planned | v0.6 | PM02.01 | PM02 | medium | not_submitted | [Rapporto](piani/pm02.01-d.md) |
| PM03.01 | Leggibilità diagnostica | task | planned | v0.6 | PM02.01 | PM03 | low | not_submitted | [Rapporto](piani/pm02.01-d.md) |
| v0.7 | Integrazione Home Assistant | milestone | planned | — | v0.6 | PM00 | Non determinabile | not_submitted | [Registro decisioni](decisions.md) |
| v0.8 | Audit e panoramica aggregata | milestone | planned | — | v0.6 | PM00 | Non determinabile | not_submitted | — |
| v0.9 | Consolidamento e regressioni | milestone | planned | — | v0.8 | PM00 | Non determinabile | not_submitted | — |
| v1.0 | Prima release stabile e riutilizzabile | milestone | planned | — | v0.9 | PM00 | Non determinabile | not_submitted | — |

## Condizioni e limiti
- Priorità alta di PM02.01 coerente con la priorità dell'automonitoraggio; PM02.02 alta secondo mandato PM00/Daniele; non attribuire livelli alle altre attività senza decisione esplicita. Il caso privato non blocca audit e aggregazione generici.
- PM00.03 è limitato al collaudo preliminare riferito da Daniele; nessuna verifica indipendente dei log CI né test browser dettagliati. Non equivale ad accettazione completa.
- PM01.01 è accettata come preparazione A–I, non come ratifica definitiva del contratto. PM00.04 accettata nel perimetro sperimentale; PM02.01 integrata con riserve non bloccanti. La dipendenza di v0.6 è PM00.04, non la conclusione di v0.5: la certificazione definitiva può avvenire dopo il collaudo PM00.05. PM00.05 resta aperta fino alla verifica Pages del candidato aggiornato con PM02.02; il precedente collaudo di navigazione dei due progetti è positivo secondo Daniele. PM02.02 integrata con riserve non bloccanti: causa 403 storica non accertata, riduzione delle richieste verificata solo in simulazione, fallback senza Web Locks non atomico e nessun coordinamento fra dispositivi. PM02.03 e PM03.01 restano pianificate.
- Tracciabilità SD, catalogo di validazione e fixture da completare prima dell'accettazione definitiva. Si possono sviluppare in parallelo con il motore.
- Adeguamenti esterni: i Master AC00/HA00 operano in parallelo previa autorizzazione locale; nessuna modifica diretta a repository esterni. Integrazione privata separata.
- Modelli: Instant per coordinamento/documentazione/collaudo; PM02 Instant per blocchi semplici, Medium per sviluppo ordinario, High solo per criticità trasversali documentate.
