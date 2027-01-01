# B07 — Mappature concettuali PMDS v0.1/v0.2
Baseline b61dd8d57d51a4e65df9ce90366bbb9a0b032ff2. Fonti: docs/standards/pmds-v0.1.md §§2–8; docs/standards/pmds-v0.2/normativa/PMDS-v0.2.md (N0/E1–E5/E9); addendum metodologico D37. E = equivalenza semantica circoscritta, P = parziale, N = nessuna rappresentazione nativa identificata. Non sono mapping eseguibili né attestazioni di copertura del lettore.

| Concetto candidato | v0.1 | v0.2 | Residuo / trattamento |
|---|---|---|---|
| Identità progetto/attività | E: project:namespace:ID | E: tuple N0/E1 | Conservare chiave originale, mapping iniettivo esplicito |
| Ruolo e assegnazione | P: assigned_to, contributors | P: responsabilità N0 | Non inferire ruolo persistente o autorità |
| Autorità delegata | P: authority decisione, narrativa | P: authority/E4 | Nativa assente catena deleghe organizzative; conservare fonte |
| Mandato | P: piano/decisione narrativa | P: decisione, condizioni E3 | Non trasformare prerequisito in facoltà |
| Facoltà e revoca | P: authorization, ambito | P: E4 scope/rev | Esaurimento, subdelega, condizioni e residui non equivalenti |
| Avanzamento | E: otto stati attività | E: N0 | Preservare proposed/in_review/superseded |
| Operatività | E: clear/at_risk/blocked/unknown | E: N0 | Non dedurre da avanzamento |
| Verifica | P: evidenze/test narrativi | P: E4 passed/failed/inconclusive | Non eseguita/non richiesta non deducibili dall'assenza |
| Accettazione | E: scalari dichiarati | E: scalari N0; E4 per ambito/rev | Non creare pronuncia da scalare |
| Distribuzione | P: scalare delivery | P: E4 per ambito/rev | Eventi multipli e forme locali da preservare |
| Decisioni | P: ID, stato, data, authority, content | P: N0/E2/E4 | Effetti e revoche parziali solo se espliciti |
| Fonti competenti | P: indice/delega | P: competenza per proprietà, E1 | Distinguere competenza documentale da autorità organizzativa |
| Evidenze e revisioni | P: evidenced_by/link | P: E5/E9 | Conservare dichiarato/acquisito/verificato |
| Checkpoint | P: singleton, baseline, next_step | P: N0 checkpoint | Residui autorizzativi e successione non integralmente strutturati |
| Pertinenza informativa | N: nessun campo dedicato | N: nessun campo dedicato | Riferimenti narrativi nel mandato; no registro nuovo |
| Accesso/uso/divulgazione | P: regole sicurezza | P: manifesto e diagnostica | Non equiparare dichiarazione a controllo accessi |
| Gerarchie/dipendenze | P: parent/depends_on/condizioni | P: N0/E2/E3 | Non convertire condizioni avanzate in dipendenza semplice |
| Priorità e metadati locali | E: valori originali/mapping | E: N0 per campi previsti | Conservare categorie, fase, rischio, beneficio, impegno |
| Issue/PR | P: evidenze | P: E9 associazioni | Nessuna inferenza di stato o accettazione |

## Regole di transizione (proposta, non autorizzazione)
Mantenere contratti esistenti e originali autorizzati. Mapping versionato per direzione, fonte, proprietà e ambito; distinguere equivalente, parziale, non rappresentabile, assente e non acquisito. Nessuna conversione silenziosa, rinumerazione, perdita di valori locali o inferenza di facoltà. Per eventuale adozione futura confrontare corpus rappresentativo e risultati semantici, mantenere lettura parallela temporanea senza doppia compilazione permanente, rollback con cache isolate e verifica accessi. Nessun roundtrip dimostrato. P-NARR/P-MD non sostituiscono le grammatiche PMDS. E6/E7/E8/E10 e altri rinvii restano fuori dal perimetro iniziale. I giudizi E valgono solo per le proprietà indicate, non per l'intero record.
