# PM02 — Pilota privato: checkpoint C2.2b
Data: 30 dicembre 2026. Branch sperimentale pm02/private-project-pilot.
Baseline pubblica invariata; nessun merge o deploy autorizzato.

## Risultati
- C2.2a: servizio loopback minimale, test Windows positivo (5c043ae).
- C2.2b.1: lettore REST GET, allowlist fonti, SHA, redirect vietati, errori sanitizzati; test positivo (cdd1795).
- C2.2b.2: candidato documentale coerente, riuso, controllo head, liste Issue/PR non acquisite; test positivo (4dd017d).
- C2.2b.3a: attesa prudenziale su quota/403/429; test positivo (15ed1e3).
- C2.2b.3b: archivio esterno, validazione, sostituzione file, recupero e accorpamento refresh; test positivo (e375100).
- C2.2b.4: test integrato sintetico predisposto; esecuzione e regressioni pendenti.

## Riserve
Nessun accesso privato reale collaudato. Nessuna credenziale o dato reale nei test.
Attesa quota in memoria per lettore, non condivisa né persistente; 403 non classificato completamente.
Concorrenza limitata alla singola istanza; permessi Windows, protezione da accessi locali, comportamento in caso di crash e sicurezza end-to-end da verificare.
Snapshot documentale intermedio, non ancora modello dashboard. Nessuna modifica PMDS o ai repository monitorati.

## Ripresa
Eseguire tutte le suite tests/*.mjs. Dopo esito positivo, integrare servizio locale, configurazione privata e adattatore pilota per blocchi autorizzati.
Modello Instant; Medium solo per problemi trasversali non risolvibili per blocchi, previa autorizzazione.


## Checkpoint conclusivo C3.4 — 30 dicembre 2026
Candidato applicativo: c04e5c32903d05ef8707ad0ca9fe649fd4ef6e76. Esito positivo del collaudo complessivo riferito da Daniele, incluse autenticazione, aggiornamento, navigazione HA/AC/PM/HA e seconda scheda. Nessuna riesecuzione indipendente di PM02 dell'intera suite finale.

- C2: acquisizione privata locale in sola lettura, PAT in memoria, configurazione e snapshot esterni al repository, sessione locale monouso.
- C3.1–2: adattatore pilota, identificativi qualificati, gerarchie, riferimenti, dipendenze e aggregazioni. Fotografia osservata: 69 interventi, 161 riferimenti originali, 6 fasi; 9 stati non interpretati. Nessuna percentuale arbitraria.
- C3.3–4: dashboard locale, registro autenticato, aggiornamento manuale e periodico, fallback, conteggi, controllo semantico specifico e cooldown condiviso nella singola istanza. Candidato finale collaudato secondo Daniele.
- Nessuna acquisizione Issue/PR private; disponibilità N/D. Nessuna modifica ai repository monitorati.

### Riserve e proposta di accettazione
Accettazione proposta del pilota locale, non certificazione di sicurezza o conformità PMDS. Controllo semantico specifico e non equivalente a validazione universale; coordinamento e quota non persistenti fra processi/dispositivi. Sessione controllata a pagina visibile; nessuna garanzia contro processi locali dello stesso utente. Nessun accesso remoto. Test sintetici e collaudo utente non equivalgono a penetration test. Adattatore HA temporaneo. PM02.03 resta sospesa. Verificare con PM00 la divergenza fra autorizzazioni operative in chat e roadmap ufficiale, che documentava solo A. Nessun merge o deploy autorizzato.

### Raccordo PM03
Riepiloghi compatti, diagnostica espandibile, indicatori adattabili, filtri priorità, distinzione ultimo controllo/ultima acquisizione. Nessuna implementazione estetica in questo mandato.

### Ripresa
PM00 valuta accettazione con riserve, audit del candidato e autorizzazione separata all'eventuale integrazione. Instant per raccordo e verifiche circoscritte; Medium solo previa autorizzazione per criticità trasversali.
