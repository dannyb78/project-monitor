# D40 — Fixture normalizzate e riserve di compatibilità

**Scopo:** materiale di collaudo derivato della PR #5, distinto dal corpus ratificato in `docs/standards/pmds-v0.2/corpus/`. Nessuno dei 110 casi o 110 oracoli originali viene modificato.

## Provenienza e riproducibilità

La cartella `normalized/` contiene **35 file JSON**, uno per scenario che il precedente harness D39 integrava soltanto in memoria. Ogni file conserva il proprio `scenarioId`, l'identità di progetto, l'istante simulato, la configurazione originale, gli eventi e i documenti normalizzati; `source.sourceBlob` identifica il blob Git originale. Il metodo di trasformazione è quello del blocco `supplement()` di `tests/pmds-v02-corpus.mjs`; il test ora **confronta esattamente** i documenti materializzati con il risultato della procedura, rilevando ogni deriva. `tests/pmds-v02-d40.mjs` verifica il digest blob, l'identità e le riserve specifiche.

Questi file **non sostituiscono** gli input storici né gli oracoli originali, e non attribuiscono al lettore capacità oltre il manifesto effettivamente collaudato. Le varianti sono *fixture del lettore*, non nuove norme.

## Scenari speciali

| Caso | Originale | Variante di prova | Interpretazione tecnica B5 |
|---|---|---|---|
| G02 | Due backslash prima di `|`: pipe delimitatore; riga con sette celle invece di sei; **rifiuto RECORD_INVALID** | `G02-escaped-pipe.json`: un backslash, pipe letterale, titolo `A\|B`; promozione | Grammatica ristretta B5, parità delle barre ed esatto conteggio celle. |
| K05 | `urgent→high` e `urgent→low`: mapping della stessa chiave contraddittorio; **rifiuto PRIORITY_UNMAPPED/error** | `K05-valid-mapping.json`: conserva `urgent→high` e `normal→high`, molti-a-uno ammesso; tabella derivata coerente | B5 distingue mapping molti-a-uno da mapping sovrapposto incompatibile. Non declassare l'errore a warning. |
| A05 | Copia pubblica scaricata prima della revoca | Nessuna variante di sintassi | Il controllo può oscurare esposizioni future, non ritirare copie già distribuite; non è un difetto del motore né una prova di revoca retroattiva. |
| CT-ORG-01 | Contiene i tipi `project` e `workstream` estranei a B2; rifiuto corretto | `CT-ORG-01-compatible.json`: il progetto è dichiarato una sola volta nell'indice, le linee MET/APP sono milestone e gli interventi figli task; tre revisioni prodotto restano nella configurazione, senza aggregazione E6 | Rappresentazione *compatibile con i tipi ammessi*, non supporto nativo per `workstream` e non certificazione del modello organizzativo generale. |

La proposta tecnica di riconciliazione è registrata in `oracoli-riconciliati.json`, separata dagli attesi storici. Accettare una variante B2 non comporta modificare retroattivamente l'oracolo originale.

## Verifiche

```sh
node tests/pmds-v02-corpus.mjs
node tests/pmds-v02-d40.mjs
```

Entrambi usano solo Node 24, fixture sintetiche e le risorse del repository; nessuna rete, nessun accesso a repository monitorati. Il test negativo su G02 e K05 non equivale a una diagnosi negativa del motore: **supera** la prova se il rifiuto è deterministico e motivato. Per A05 si verifica il blocco dell'esposizione controllata, non la cancellazione di copie esterne.

**Residui strutturali esclusi:** E6–E8/E10, deleghe concatenate, supporto nativo `project`/`workstream`, repository privati, golden esterni e certificazione generale di sicurezza. La validità di una vista organizzativa alternativa resta soggetta alla valutazione di PM00 e, se necessario, a un distinto chiarimento PM01.
