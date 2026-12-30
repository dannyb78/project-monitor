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
