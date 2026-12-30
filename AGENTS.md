# Project Monitor — istruzioni operative
- Consultare README.md, STATUS.md, docs/roadmap.md, docs/decisions.md e docs/architecture.md prima di operare; verificare baseline effettiva.
- PM00 coordina PM01 (metodologia e standard), PM02 (motore), PM03 (dashboard). Daniele autorizza modifiche e pubblicazioni.
- Distinguere metodo generale di gestione e strumento informatico di governo. Il metodo è indipendente da piattaforme e collaboratori; consultazioni e adozione progressive secondo roadmap.
- Repository autonomo. Accesso ai repository esterni monitorati in sola lettura. Proporre adeguamenti ai rispettivi Master; evitare adempimenti ridondanti.
- GitHub è fonte ufficiale; distinguere stato documentato, rilevato, dedotto e ignoto. PR e test non equivalgono ad accettazione. Segnalare divergenze e preservare ultima fotografia valida.
- Privilegiare configurazioni e contratto documentale comune; isolare cache, configurazione e diagnostica per progetto/repository/branch/adattatore.
- Niente credenziali pubblicate, dati privati, servizi esterni o dipendenze rilevanti senza approvazione.
- Lavorare per blocchi verificabili; consolidare risultati e checkpoint. Test automatici prima del rilascio, collaudo reale separato.
- Usare il modello meno oneroso: Instant per coordinamento e verifiche semplici; Medium per sviluppo ordinario; High per criticità complesse; Extra High/Pro eccezionali. Preferire più prompt circoscritti quando efficiente. Ogni prompt operativo indica modello, motivazione ed escalation. Evitare chiamate, test e modalità agentiche non necessari.

- Applicare le convenzioni sperimentali in [docs/standard_documentale.md](docs/standard_documentale.md). Roadmap/delega per avanzamento, decisioni per ratifiche, STATUS per checkpoint. Non duplicare gli stati. Non dichiarare conformità prima delle verifiche. La modifica di questo repository con mandato proprio è distinta dalla sua acquisizione in sola lettura dal portale.

- Branch: mantenere main come linea permanente; usare branch temporanei per mandato, con PR dedicate e senza riutilizzare branch già integrati. Attivare la cancellazione automatica dei branch head dopo merge nelle impostazioni del repository (verificarla prima delle integrazioni). Per PR chiuse senza merge o branch non associati a PR, verificare il lavoro non integrato e ottenere autorizzazione prima della cancellazione; mai eliminare lavoro in corso. Dopo integrazione verificare l'esito della cancellazione e ripulire i riferimenti locali obsoleti.

## Responsabilità e mandati
Daniele decide, autorizza e accetta; PM00 coordina, assegna e consolida entro facoltà esplicite. PM01 mantiene metodo e contratto; PM02 acquisizione, interpretazione e motore; PM03 rappresentazione. Il ruolo non coincide con la chat. Ogni mandato identifica risultato, perimetro, fonti/revisione, responsabile, facoltà, criteri di verifica, limiti e punto di ripresa. La presa in carico non estende le facoltà. Il responsabile riferisce risultati, evidenze, riserve e autorizzazioni residue. Accettazione, integrazione e pubblicazione restano distinte. Usare piani e rapporti esistenti, senza registri duplicati.
