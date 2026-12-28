# Project Monitor — v0.4.2
Portale statico di monitoraggio GitHub in sola lettura. Primo progetto registrato: Chords Viewer (dannyb78/accordi). Nessun cambiamento ai repository monitorati.

## Avvio e pubblicazione
- Da questa cartella: python -m http.server 8000, quindi aprire http://localhost:8000/.
- Test senza dipendenze: node tests/regression.mjs.
- Repository di distribuzione indipendente: dannyb78/project-monitor, branch main, GitHub Pages da main / (root); .nojekyll incluso. Non richiede una pipeline di build, token, server applicativo o servizi esterni.
- Il sito è pubblico. Registrare esclusivamente repository e fonti pubblici. Non includere token, dati privati o file del repertorio.

## Aggiungere un progetto
Inserire un file di configurazione in projects/, registrarlo in config/projects.json e implementare o riusare un adattatore autorizzato nel registro di core/bootstrap.js. Lo snapshot iniziale è facoltativo; se presente deve appartenere al repository indicato. Un secondo progetto reale non è ancora attivato. La selezione del progetto ricarica la pagina e sincronizza soltanto quello selezionato.

## Stato
v0.4.2 separa il portale, il lettore GitHub, la sincronizzazione, la persistenza e l'adattatore Chords Viewer. Il grafo conserva relazioni curate. La base incorporata è pubblica e il commit è indicato nell'interfaccia. Le liste Issue/PR sono acquisite separatamente. La sincronizzazione segue le fonti effettive; i ritardi documentali sono ammessi. I test sono automatici con DOM e rete simulati; collaudo browser e Pages restano necessari.
