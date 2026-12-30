# PMDS v0.2 — documentazione pubblica proposta (D37)

**Stato:** specifica normativa, addendum e profilo iniziale ratificati il 30 dicembre 2026 con D37. **Pubblicazione:** non ancora autorizzata; questo archivio è solo il candidato di export. **Operatività:** il lettore corrente continua a utilizzare PMDS v0.1; PMDS v0.2 non è implementato né certificato.

## Documenti e loro funzione

| Percorso | Natura | Descrizione |
|---|---|---|
| [normativa/PMDS-v0.2.md](normativa/PMDS-v0.2.md) | Normativa | Contratto v0.2 e appendici storiche A–B4 subordinate alla prevalenza B5. |
| [normativa/addendum-metodologico.md](normativa/addendum-metodologico.md) | Normativa | Precisazioni MET/ORG e disposizioni di riconciliazione ratificate. |
| [profilo/guida-manifesto.md](profilo/guida-manifesto.md) | Informativa | Guida alla distinzione tra lettore v0.1, profilo v0.2 e manifesto. |
| [profilo/manifesto.schema.json](profilo/manifesto.schema.json) | Forma dati proposta | Schema JSON del manifesto; non garantisce validazioni semantiche/policy. |
| [profilo/manifesto.example.json](profilo/manifesto.example.json) | Esempio | Dichiarazioni `not_evaluated` sintetiche, nessun supporto certificato. |
| [profilo/alias_intestazioni_v0.2_candidato.json](profilo/alias_intestazioni_v0.2_candidato.json) | Profilo ratificato | Dizionario proposto delle intestazioni; non inventario del lettore v0.1. |
| [profilo/alias_valori_effettivi_v0.1.json](profilo/alias_valori_effettivi_v0.1.json) | Informativa | Inventario effettivo degli alias nel lettore v0.1 alla baseline verificata in D36. |
| [profilo/riserve-e-limiti.md](profilo/riserve-e-limiti.md) | Informativa | Limitazioni, capacità rinviate, test ancora non eseguiti. |
| [prove/catalogo-C1-C2.md](prove/catalogo-C1-C2.md) | Specifica sperimentale | Catalogo di mutazioni e risultati attesi. |
| [prove/mappatura-V-FT-CA.md](prove/mappatura-V-FT-CA.md) | Specifica sperimentale | Raccordo V01–V34, FT01–12, CA01–14. |
| [corpus/](corpus/base/README.md) | Esempi sintetici | Scenari, documenti sintetici, oracoli; nessun esito applicativo positivo attestato. |

## Prevalenza

La decisione D37 ratifica il perimetro della specifica D36; le formulazioni temporali «non ratificato» inserite durante la preparazione A–B4 sono storiche. Il consolidamento B5 prevale sui dettagli A–B4 incompatibili. Le capacità N0/E1/E2/E3/E4/E5/E9 hanno il perimetro dichiarato; E6/E7/E8/E10 rimangono rinviate o soltanto semantiche nei limiti descritti. Non estendere i confini di acquisizione o divulgazione per effetto della ratifica.

## Provenienza e limiti

Questa estrazione preserva le regole normative ratificate e sostituisce esclusivamente titoli redazionali, riferimenti di lavorazione e denominazioni illustrative non necessarie. L'elenco puntuale delle trasformazioni e gli hash sorgente/export sono conservati nel **rapporto di consegna privato a PM00**, non incluso nell'export. Le matrici di tracciabilità e i rapporti di consultazione sono esclusi perché materiale di lavoro, non norma pubblica. Nessuna suite v0.2 è stata eseguita.

## Destinazione proposta

Pubblicare eventualmente sotto `docs/standards/pmds-v0.2/` nel repository Project Monitor, conservando invariato `docs/standards/pmds-v0.1.md`. **Non modificare** la dichiarazione della versione operativa `0.1` nel README del progetto fino a un successivo mandato applicativo e di migrazione.
