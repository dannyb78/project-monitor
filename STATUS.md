# Stato operativo — 1 gennaio 2027

## Checkpoint
| Campo | Valore |
|---|---|
| Data | 2027-01-01 |
| Versione applicativa | v0.8 candidata; recupero privato D54 integrato; deploy verificato success |
| Baseline applicativa | main b923e606b67aab5e088a87754a357bdd522da46b (PR #10) |
| Contratto sperimentale | [PMDS v0.1](https://github.com/dannyb78/project-monitor/blob/751dcea6749411aebf306661d313c538315664a3/docs/standards/pmds-v0.1.md) |
| Ultimo blocco | D57: PM00.09 sospesa al checkpoint C |
| Prossimo punto di ripresa | [PM02.08 D57](docs/piani/pm02.08-d57.md): presa in carico |
| Criticità | Causa storica HTTP 403 ignota; riduzione non misurata su traffico reale prolungato; fallback senza Web Locks non atomico, nessun coordinamento fra dispositivi; priorità Issue non associate, leggibilità diagnostica; tracciabilità SD e catalogo V incompleti |
| Autorizzazioni pendenti | D57: PM02.08 autorizzata entro mandato; merge e rilascio del candidato riservati; PM00.09 sospesa |

## Evidenze e contesto
- D10: squash PR #1 riuscito; precedente collaudo Pages con due progetti navigabili riferito positivo da Daniele, problema di sincronizzazione successivamente affrontato da PM02.02.
- D11: squash [PR #2](https://github.com/dannyb78/project-monitor/pull/2) autorizzato da Daniele e riuscito; head autorizzato bed89179fa2c03cee5ce1cb58eeb83568c64fbc4; al momento dell'integrazione il tree del merge coincide con quello del candidato. Branch temporaneo eliminato automaticamente.
- Otto suite automatiche PASS riferite da Daniele su Windows/Node.js v24.22.3 al commit d8d82a35be8bf284e5a1b9a8af77b60b7879ea43; nove prove browser PASS al commit 01c4df25dc97cd9881993d4aec97345c596f917d; successive modifiche documentali. Nessun check CI associato al candidato; PM00 non ha rieseguito i test.
- Simulazione per progetto: REST 48 → 22/ora (-54,17%); Raw Chords Viewer 36 → 6/ora e Project Monitor 72 → 12/ora (-83,33%). Non equivale a misura reale prolungata. Quattro avvisi HISTORICAL_DATE_UNKNOWN previsti dal contratto sperimentale.
- Due progetti: Project Monitor nativo e Chords Viewer legacy. [Deploy Pages](https://github.com/dannyb78/project-monitor/actions/runs/52589151629) riuscito sul commit c10bb379de22939672a4dc188039e2b00503ebfd; collaudo utente 7/7 positivo. Nessuna certificazione PMDS completa. Nessun intervento sui repository esterni.
- D12: Daniele conferma il 29 dicembre 2026 tutte le sette prove Pages: intestazione v0.6, navigazione dei due progetti, manuale, riuso cache, diagnostica richieste, PM02.02 completata in roadmap, nessuna nuova anomalia. Esiti riferiti, non rieseguiti da PM00. Riserve residue invariate.
- Consultare [roadmap](docs/roadmap.md), [decisioni](docs/decisions.md), [rapporto PM02.01](docs/piani/pm02.01-d.md) e [rapporto PM02.02](docs/piani/pm02.02.md).

- D13–D22: metodo generale indipendente da piattaforme e collaboratori, Project Monitor strumento di governo; consultazioni anticipate e adozione iterativa. [Piano evolutivo](docs/piani/evoluzione-metodo.md). Nessun cambiamento applicativo.

- D23–D27: candidato S09 acquisito, 12 documenti; tracciabilità MET/ORG/SD non certificata, S01–S02 integrali mancanti. Archivio integrale non pubblicato per prudenza (riferimenti a fonti private). [Audit e proposta](docs/piani/pm00.06-ab.md).

- D29: squash PR #3 autorizzato da Daniele, head df6ec5f39c7c341dbeed8b0f3660e963f3e2d6f3, merge 9332615bad45e25ceb6c8eb9a29f9d72a9aa0a9e. 68 record acquisiti prima del merge; quattro avvisi storici. Collaudo Pages successivamente confermato 8/8 da Daniele. [Rapporto](docs/piani/pm00.06-d29.md).

- Collaudo D29 riferito positivo da Daniele (8/8) sul portale: fotografia valida main `50165d324a8b5cc0c066918d3e2cf6c1976bb792` acquisita 30/12/2026 11:20:10; ultima acquisizione riuscita; sincronizzazione manuale REST 3, Raw 0, errori 0, riuso cache/documenti sul medesimo SHA, Web Locks, quattro avvisi storici D01–D04. Acquisizione automatica precedente 11:19:00 REST 4, Raw 6, errori 0. La pagina osservata prova la disponibilità e l'acquisizione della baseline, non un workflow CI né un test browser indipendente. Riserve PM00.06 e PMDS ancora aperte. D30 successivamente approvata.

- D30: Daniele conferma D29 8/8 e autorizza PM00.07, HA00 A–B in sola lettura. [Mandato](docs/piani/pm00.07-ha00.md). S09 integrale da trasferire privatamente; nessuna modifica esterna.

- D31: PM02.04 A–D accettata tecnicamente con riserve da Daniele. Candidato collaudato c04e5c32903d05ef8707ad0ca9fe649fd4ef6e76; checkpoint eb0811c483a882aa9818675ebe384e08548bceb1. [Rapporto D31](docs/piani/pm02.04-d31.md). Autorizzazioni intermedie riferite da PM02, non integralmente recuperate; D31 non costituisce ricostruzione retroattiva. Nessun merge o pubblicazione del pilota.

- D32: [esiti minimizzati e mandato C](docs/piani/pm00.07-d32.md). Rapporto HA00 privato; nessuna modifica esterna. Benefici e compatibilità tecnica da verificare.

- D33: [mandato conclusivo HA00](docs/piani/pm00.07-d33.md). Preparazione integrazione PM02.04 I01–I03 precedentemente autorizzata, ora sospesa; I01.1 aperta. Nessuna modifica esterna.

- D34: [mandato di integrazione documentale HA00](docs/piani/pm00.07-d34.md). Nessuna modifica esterna eseguita da PM00.

- Riscontro D34: integrazione privata riferita positiva da HA00, mandato metodologico chiuso con riserve; nessuna verifica indipendente PM00. Ulteriori piloti rinviati.

- D35: [ripresa preparazione PM02.04](docs/piani/pm02.04-d35.md); nessun merge o pubblicazione autorizzati.

- Chiusura D35: [rapporto PM00](docs/piani/pm02.04-d35-closure.md), [PR #4](https://github.com/dannyb78/project-monitor/pull/4) integrata in `9541ce2`, [Pages](https://github.com/dannyb78/project-monitor/actions/runs/52770801599) riuscito. Regressioni 26/26 e Windows 6/6 riferite positive, non ripetute da PM00. Riserve accettate e mantenute. La precedente dicitura D35 'nessun merge o pubblicazione autorizzati' si riferiva alla fase preparatoria, prima della successiva autorizzazione esplicita di Daniele.

- D36: [mandato conclusivo PM01](docs/piani/pm01.03-d36.md); due richieste dashboard pianificate, nessuna implementazione autorizzata.

- D37: [ratifica documentale e mandato export](docs/piani/pm01.03-d37.md). PMDS v0.1 operativo; specifica v0.2 ratificata ma non pubblicata né implementata. Pacchetto conclusivo privato.

- D38: autonomia specialistica permanente secondo [AGENTS.md](AGENTS.md); applicazione ai prossimi mandati, nessuna riapertura. PM01.04 prosegue secondo D37; pubblicazione e sviluppo restano non autorizzati.

- D39: [export PMDS v0.2](docs/standards/README.md) e [mandato PM02.05](docs/piani/pm02.05-d39.md); riserve PM01.04 accettate, fixture non eseguite, v0.1 operativo. Nessuna modifica applicativa; PM03 e altre attività sospese non riattivate.

- D42: [mandati per fase e continuità operativa](AGENTS.md) approvati. PM02.05/D40 consegnata con riserve; PR #5 aperta, head `798f2da4`, CI positiva. D41 resta proposta; nessun merge applicativo o avvio PM03 autorizzato da D42.

- D41: PM02.05 accettata tecnicamente con riserve, PR #5 integrata in `ae8aa692`; pubblicazione Pages autorizzata, verifica deploy e collaudo reale pendenti. PMDS v0.1 operativo; PM03 non avviata. [Rapporto](docs/piani/pm02.05-rapporto.md).

- Chiusura D41 (31 dicembre 2026): deploy Pages 52933768752 verificato success; Daniele conferma collaudo pubblico 6/6 (apertura, navigazione CV/PM, refresh manuale, grafo/roadmap/Issue, assenza HA pubblico, nessuna regressione evidente). PM02.05 completata e accettata con riserve. Nessuna riesecuzione indipendente del collaudo browser o locale HA; nessuna migrazione reale v0.2 o certificazione integrale. PM03 resta pianificata fino ad autorizzazione del mandato.

- D43 (31 dicembre 2026): mandato PM03.01–04 assunto su branch `pm03/d43-dashboard-v08`, PR #6 in bozza. Candidato con diagnostica strutturata, panoramica iniziale del singolo progetto, fronti aperti indipendenti dal grafo, decisioni, collegamenti Issue espliciti in v0.2 e favicon SVG. Nessuna modifica a main/Pages, PMDS v0.1 operativo. Test automatici e collaudo browser in corso; collaudo umano e verifica privata locale da completare. [Piano e prove](docs/piani/pm03-d43.md).

- Verifica automatica D43 (31 dicembre 2026): CI [run 52938056791](https://github.com/dannyb78/project-monitor/actions/runs/52938056791) conclusa success sulla head applicativa `4b259ec250b38516f97b954979ee823aed45e363`. Browser Chrome headless su demo simulata e suite Node positive. PR #6 resta draft; non costituisce collaudo funzionale di Daniele o verifica del servizio HA locale. Main e Pages invariati.

- Consegna D43: PR #6 squash `35814fb315fec04001b1a949f0edefdb4b02eb91`, CI definitiva [52944660350](https://github.com/dannyb78/project-monitor/actions/runs/52944660350) positiva; branch eliminato. Daniele conferma pubblicazione v0.8 candidata. Verifica indipendente del deploy non disponibile. Accettazione definitiva pendente. [Rapporto](docs/piani/pm03-d43.md).

- Valutazione PM00 D43 (31 dicembre 2026): PR #6 integrata, CI e deploy Pages verificati success, panoramica approvata funzionalmente da Daniele, pilota HA positivo salvo Issue/PR non acquisiti; PM03.01–04 valutate favorevolmente con riserve. Ratifica finale di Daniele ancora da esplicitare; v0.8 non completata. PM01/PM02 non attivate. [Rapporto](docs/piani/pm03-d43.md).

- D44 vigente: D43 ratificata con riserve; v0.8 sospesa al checkpoint stabile. PM01.05–07 unico mandato autorizzato, presa in carico da effettuare nella chat PM01. PM00.08–09 e ripresa software pianificate. Instant obbligatorio; cambio modello bloccato da Daniele: incertezza sostanziale o insufficienza richiedono checkpoint e segnalazione, non escalation. Nessun nuovo codice o intervento esterno. [Mandato](docs/piani/pm01-d44.md).

- Addendum D44: mandato PM01.05–07 integrato con consapevolezza del perimetro, successione verificabile e audit di ricostruibilità. Priorità, facoltà e vincolo Instant invariati; nessun nuovo gate. [Mandato aggiornato](docs/piani/pm01-d44.md).

- D45 vigente: metodo D44 ratificato con riserve; PR #7 integrata squash `b7e2073cb05ca68ce02ce2905492bed3c762323c`, cinque blob identici al candidato, branch temporaneo eliminato. Prove reali non eseguite, nessuna CI associata alla head. PMDS invariato. PM00.08 avviata; PM00.09 successiva, sviluppo sospeso. [Decisione e adozione](docs/piani/pm00.08-d45.md).

- PM00.08 / HA00 (31 dicembre 2026): raccordo ricevuto, master privato verificato a `88e47316`; adozione documentale accettata con riserve da Daniele. RA08 sostanziale (facoltà operative incomplete), RA14 non eseguita per scelta del pilota; prove indipendenti pre-consolidamento e nessuna successione reale. Autonomia comportamentale non conforme secondo rapporto HA00. PM00.08 aperta in attesa AC00. [Dettagli](docs/piani/pm00.08-d45.md).

- D46 approvata da Daniele: mitigazione RA08 trasversale, riconciliazione facoltà vigenti e audit mirato in PM00.08–09. RA08 resta aperta fino a verifica; HA00 accettata con riserve, AC00 atteso. Nessuna migrazione o ripresa software. [D46](docs/piani/pm00.08-d46.md).

- HA00 D46 (31/12/2026): commit master `b67c3133` verificato (2 documenti, +27/-0); audit 6/7 positivo riferito da HA00, non rieseguito PM00; RA08 parziale e aperto per completezza non dimostrata delle facoltà operative specifiche. Auditor dichiara GPT-6, non attestata configurazione Instant prescritta. Valutazione PM00 favorevole con riserva, accettazione di Daniele pendente. PM00.08 resta in corso. [Raccordo](docs/piani/pm00.08-d46.md).

- D47 approvata: ricognizione straordinaria delle autorizzazioni HA, misura estemporanea di integrazione di un progetto preesistente; AC da valutare dopo rapporto, nessuna attivazione straordinaria PM. RA08 aperta, nessuna revoca o estensione implicita. [D47](docs/piani/pm00.08-d47.md).

- PM00.08 / AC00 (31/12/2026): D45 Chords Viewer accettata da Daniele con riserve non bloccanti, PR #218/#220/#221 e main `2bc44c90` verificate. Audit riferito RA 7/9/2, SM 3/4; successione reale e rappresentabilità MP non testate. D47 straordinaria non necessaria per AC, D46 ordinaria. HA D47 in corso; PM00.08 non conclusa fino alla sua integrazione e al bilancio interno. [Raccordo](docs/piani/pm00.08-d45.md).

- D48 approvata da Daniele il 31/12/2026: indirizzo strategico metodo/standard prima della dashboard personale, benchmark circoscritto e adozione reale. In attesa dei feedback dei coordinatori prima di definire nuovi mandati. D47 e attività già autorizzate preservate; sviluppo dashboard sospeso, PM00.09 da ripianificare. [D48](docs/piani/pm00-d48.md).

- D47 HA conclusa e accettata da Daniele; RA08 chiusa localmente. PM00 verifica baseline e delta documentale in sola lettura; audit riferito 7/7 con tre riserve non bloccanti, nessun subentro o test live. Nessuna replica AC. PM00.08 resta aperta per governo interno; D48 attende feedback. [Chiusura D47](docs/piani/pm00.08-d47.md).

- Pianificazione D48 approvata e registrata: PM01.08–09, PM00.10, PM00.09 ricollocata, PM02.07, PM03.05, PM00.11; PM02.06 resta pianificata. Consultazioni PM01/PM02/AC00/HA00 da trasmettere, nessun mandato esecutivo attivo D48. Ricognizione interna PM00.08 avviata, verifica residui e audit indipendente pendenti. [D48](docs/piani/pm00-d48.md).

- D48: consultazioni PM01/PM02/HA00/AC00 concluse 4/4, favorevoli; integrazioni qualitative registrate nel [piano D48](docs/piani/pm00-d48.md). Roadmap invariata. PM00.08 verifica interna residua; benchmark non ancora attivato.

- PM00.08: ricognizione interna e verifica branch/PR effettuate; zero PR aperte, branch storico pilota conservato. Audit indipendente RA08 PM e accettazione residui; benchmark D48 non attivo. [D46](docs/piani/pm00.08-d46.md).

- D49 approvata da Daniele il 01/01/2027: RA08 PM 7/7 con due riserve non bloccanti (audit riferito), PM00.08 accettata con riserve e chiusa; PM01.08 autorizzata, PM01 capofila e PM02 B06. Presa in carico da comunicare. Le annotazioni precedenti sono storiche. [Mandato](docs/piani/pm01.08-d49.md).

- D50 approvata da Daniele il 01/01/2027: PM01.08 accettata con riserve, PR #8 squash 5865a3421ca3e7940bf630658e0e47b5a8fd60d5, documento identico al candidato, branch temporaneo eliminato. PM01.09 autorizzata, presa in carico da comunicare. Alternativa B indirizzo, non norma. [Mandato](docs/piani/pm01.09-d50.md).

- Addendum D50 approvato: PM01.09 include contesto operativo minimo sufficiente e precisazione dell'instradamento delle proposte, senza nuova fase o modifica normativa immediata. [Mandato](docs/piani/pm01.09-d50.md).

- D51 approvata da Daniele 01/01/2027: PM01.09 accettata con riserve, PR #9 squash c11b6ce2c7c0ef401167c32a6c732a14a0870cbb, 7/7 documenti identici, branch eliminato. Metodo e semantica ratificati sperimentalmente; PM00.10 attiva. [Mandato](docs/piani/pm00.10-d51.md).

- PM00.10: istruzioni ChatGPT sostituite (conferma Daniele); AGENTS consolidato in sintesi vigente, fonti selettive per ruolo, nessuna variazione di facoltà. AC candidato favorevole, integrazione autorizzata da Daniele alle condizioni locali, esito pendente. HA riscontro pendente. [Checkpoint](docs/piani/pm00.10-d51.md).

- D51: rapporto HA00 favorevole con riserve, integrazione documentale verificata; istruzioni ChatGPT locali da confermare. AC PR #222 ancora aperta all'ultima verifica. PM00.10 in corso; [raccordo](docs/piani/pm00.10-d51.md).

- D51, 1 gennaio 2027: Daniele conferma aggiornamento delle istruzioni generali ChatGPT HA. Adozione documentale locale HA completata; applicazione incrementale ai ruoli alla ripresa delle attività. Nessuna validazione comportamentale dichiarata.

- D51, 1 gennaio 2027: AC00 comunica integrazione autorizzata PR #222; PM00 verifica merge, main eaffcf24610426849f370cf62a35d782027ce185, CI 53127228868 success, tre soli file documentali e identità dei contenuti dei tre file rispetto al candidato. Identità dell'intero tree riferita da AC00, non verificata direttamente. Adozione repository AC conclusa; conferma istruzioni ChatGPT AC ancora da acquisire. PM00.10 non ancora accettata; PM00.09 separata.

- D51: Daniele conferma aggiornamento istruzioni ChatGPT AC. Tutti e tre i progetti allineati documentalmente; risultato sottoposto ad accettazione, nessuna validazione comportamentale dichiarata.

- D52: un solo fronte operativo PM alla volta per sostenibilità del coordinamento umano. PM02.06 attiva; riallineamento fonti dopo integrazione privata, senza modifiche UI.

- D53 B: verifiche integrative autorizzate da Daniele e concluse; V01 mitigata, V02/V03 sciolte nei casi verificati, V04 residua. D54: accettazione con riserve e squash PR #10 `b923e606b67aab5e088a87754a357bdd522da46b`; tree identico alla head candidata, CI 53154829746 success. [Rapporto integrativo](docs/piani/pm02.06-d53-b.md). PMDS e D52 invariati; PM00.09 non attivata.

- D54: Pages run 53155132696 success sulla baseline 7bdfdbb164c87edf2bd681661f0e7c06407061ac; controllo mirato tree e differenziale senza nuove fotografie private o configurazioni private. Nessun collaudo browser indipendente o scansione integrale; PM00.09 non attivata.

- D55: Daniele autorizza PM00.09 A–E in sequenza D52. Blocco A avviato; [mandato e checkpoint](docs/piani/pm00.09-d55.md). Nessuna attivazione software.

- D55 A: PM02.03 superata da PM02.05, v0.9 avviata per D52/D54, dipendenza PM02.07 esplicitata. Pronunce aggregate storiche non dimostrate; mantenute. [Checkpoint](docs/piani/pm00.09-d55.md).

- D56 A–C (Daniele, 2027-01-01): v0.5, v0.6 e v0.8 completate e accettate con riserve. v0.5 sperimentale, nessuna certificazione PMDS; v0.6 motore sperimentale, PM02.03 superata; v0.8 chiusura del perimetro realizzato, superamento della sospensione D44 limitatamente alla chiusura. Residui di validazione e tracciabilità a PM00.09, interpretazione e associazioni a PM02.07, rappresentazione a PM03.05; panoramica globale rinviata. Limiti storici conservati. Nessun nuovo mandato, modifica applicativa o PMDS; METODO e v0.9 invariati. B–E non avviati.

- D57: Daniele approva anticipazione della distribuzione stabile privata; unico fronte PM02.08, presa in carico pendente. A/B conclusi, C avviato e sospeso, D/E non avviati. D51/D52/PMDS invariati.


- D57 (2027-01-01): Daniele accetta PM02.08 con limiti dichiarati e autorizza squash e rilascio Windows. PR #12 integrata in f524d019e94c30bf7e9aa71ac3a5d21211d66c0f; branch eliminato, 17/17 blob identici alla head bef740e72c0397b3a5eaa7129806fab82cfa40ea. CI candidate 53206851313 e 53206851325 positive; nessuna CI post-merge rilevata. T01–T09 accettati nel perimetro documentato. Rilascio ancora pendente: pacchetto da revisione Git tramite local/windows/package.ps1, nessuna Release GitHub prescritta esplicitamente dal mandato. Limiti sicurezza e riserve di rappresentazione preservati nel rapporto; raccordo D55 C sospeso fino a chiusura distributiva. D52 e PMDS invariati; nessun nuovo mandato.


- Chiusura D57 (2027-01-01): Daniele trasmette output PowerShell D57 RELEASE: PASS; clone pulito e checkout f524d019e94c30bf7e9aa71ac3a5d21211d66c0f, due generazioni tramite package.ps1 con SHA256 identico AE502742BAEE868C9A37EFDC53BEB5B5A2A70C656DD03ABC342ACAF098B65AC6. Pacchetto ProjectMonitor-D57-Windows.zip generato localmente; nessuna GitHub Release, nessuna verifica indipendente dei byte del file locale. PM02.08 completata e accettata con limiti dichiarati; distribuzione intermedia, non chiusura v0.9. D52 e PMDS invariati. Riserve HA destinate a D55 C, prossimo blocco già autorizzato; ripresa subordinata al completamento della successione PM00. Nessun nuovo mandato.


- Successione PM00: Daniele valida esplicitamente la ricostruzione sulla baseline 378aec1540f1a6401e242035ddf387a7ba6948c9 con i limiti dichiarati e dispone ripresa D55 C già autorizzata. D57 conclusa; PM00.09 unico fronte, D/E non avviati. Metodo, facoltà, riserve e PMDS invariati. Nessun nuovo mandato.


- D55 A–G (Daniele, 2027-01-01): PM00.09 completata e accettata con riserve; D51 confermato sperimentale, S01–S03 approvate come precisazioni semantiche, 17 requisiti acquisiti nella pianificazione PM02.07/PM03.05 senza attivazione. PR #13 squash b30dd6a03b2a741f69043ff36fb01babaecbf707, head 929735c3, blob identico; CI non applicabili per filtri path. Riserve applicative, universalità non certificata e sostenibilità non misurata conservate. D52 e PMDS invariati; D58 non approvata. Nessun fronte operativo attivo; prossimo mandato PM02.07 da autorizzare. [Piano D55](docs/piani/pm00.09-d55.md).


- D58 (2027-01-01, Daniele): proposta di distribuzione online riservata rinviata, non respinta né approvata. Pianificazione vigente confermata; D57 locale preservata. Nessun servizio, privatizzazione, implementazione o mandato autorizzato. PM02.07 prossimo mandato da deliberare; D52 e PMDS invariati.


- D59 (Daniele, 2027-01-01): approvato mandato unitario PM02.07 P01–P06, R02.01–R02.09, T01–T11 e facoltà/esclusioni. Unico fronte D52, presa in carico PM02 pendente. Nessun merge applicativo, distribuzione, modifica PMDS, UI, scrittura esterna o D58. [Mandato](docs/piani/pm02.07-d59.md).


- D58 (2027-01-02, Daniele): riapertura circoscritta alla preparazione Vercel senza deployment. Progetto project-monitor, account dannyb78 Hobby, collegato al repository PM, branch main. Vercel Authentication attiva (all_except_custom_domains), nessun dominio configurato; Ignored Build Step `exit 0` e anteprime disabilitate, impostazioni confermate manualmente da Daniele. Zero deployment rilevati prima del consolidamento. Nessuna credenziale privata, implementazione, pubblicazione, spesa o privatizzazione autorizzata. Protezione effettiva da collaudare prima di dati privati. D57 preservata; PM02.07 unico fronte D52; PMDS invariato.


- 2027-01-02 — Evidenza sperimentale negativa D51, segnalazione AC00 relativa al rapporto progettuale AC05 #76 rev.1. Daniele autorizza consolidamento e raccordo consultivo PM01. Secondo AC00: progettazione dichiarata conclusa e cinque decisioni approvate, ma specifiche IM01–IM09, CA01–CA28 e T01–T17 non integralmente recuperate dalle fonti consultate; implementazione sospesa. Segnalata possibile insufficienza delle facoltà documentali del mandato e del controllo di completezza alla consegna. Fonte: rapporto AC00 trasmesso da Daniele il 2027-01-02; nessun audit indipendente AC, perdita definitiva non dimostrata. Consultazione PM01: distinguere lacuna del metodo D51 (M04/M08/M09/M11), contratto semantico (mandati/evidenze/continuità), profili e PMDS vigenti, oppure applicazione locale; valutare persistenza dei prodotti prescritti e facoltà necessarie, senza nuovi registri o gate ridondanti. Risultato atteso: parere motivato con riferimenti e eventuale proposta, non modifica. Recupero #76 di competenza AC00/AC05. D55 chiusa, PMDS invariato, PM02.07 unico fronte D52; nessuna modifica esterna o attivazione di sviluppo. Raccordo consultivo da trasmettere, integrazione documentale riservata.


- D60 (2027-01-02): consultazione PM01 conclusa, parere approvato da Daniele. P01/P02 recepite nel metodo D51 e istruzioni; [decisione](docs/decisions.md) e [formulazioni](docs/metodo/candidato-d50/01-metodo.md#precisazioni-d60-daniele-2027-01-02). Nessuna lacuna strutturale semantica/PMDS rilevata; causa AC05 #76 non accertata. Raccordo informativo AC00/HA00 da trasmettere. D55 chiusa, PM02.07 unico fronte D52; nessuna modifica applicativa o esterna.


- D59 chiusura (Daniele, 2027-01-02): PM02.07 completata e accettata nel perimetro tecnico verificato con limiti dichiarati (accepted_with_reservations). P01–P06, R02.01–R02.09, T01–T11 positivi; collaudo operativo HA/E06 attestato da Daniele, riserva operativa sciolta, configurazione stabile da adeguare in distribuzione. PR #15 squash 5eb9612940af8ee28ff501cb41d6668e5f14d27d, head 39e83950a26395e48f71fcc56ad4a305aacd6b96, CI 53306185438 e 53306185441 success; 29/29 blob identici, branch eliminato, D60 preservata. Vercel quattro tentativi CANCELED, nessuna pubblicazione. Limiti di rappresentabilità/vigenza, copertura e sicurezza non certificata preservati; UI a PM03.05. Nessuna distribuzione, D58 implementativa o PM03.05 attivata; nessun fronte specialistico attivo. D52 e PMDS invariati. [Checkpoint](https://github.com/dannyb78/project-monitor/blob/39e83950a26395e48f71fcc56ad4a305aacd6b96/docs/piani/pm02.07-d59-checkpoint.md).


- D58 attivazione (Daniele, 2027-01-02): approvato mandato unitario PM02.09 P01–P06, T01–T10, unico fronte D52; presa in carico pendente. Sequenza PM02.09 → PM03.05 → validazione integrata v0.9 → PM00.11. Deployment di collaudo esclusivamente protetti previa verifica sicurezza; nessun merge applicativo, pubblicazione definitiva, privatizzazione, spesa, modifica PMDS, scrittura esterna o attivazione PM03.05. D57 preservata. [Mandato](https://github.com/dannyb78/project-monitor/blob/main/docs/piani/pm02.09-d58.md).
