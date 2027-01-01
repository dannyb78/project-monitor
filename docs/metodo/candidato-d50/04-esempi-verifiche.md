# B06 — Esempi e verifica analitica candidata
Baseline b61dd8d57d51a4e65df9ce90366bbb9a0b032ff2. Casi sintetici, non prove di esecuzione o successione reale. Riscontro mediante lettura delle bozze 01–03; nessuna attestazione di conformità.

## Esempio individuale P-NARR
Progetto P1: riordinare l'archivio personale. Titolare e decisore: persona A. Fonte competente: questo documento, revisione 1. A1 inventario concluso, elenco E1 verificato da A; A2 riordino in corso, prossimo passo classificare i documenti residui. D1: conservare gli originali, efficace dalla revisione 1. Nessuna delega o accettazione separata richiesta. Non divulgare documenti personali. Non servono Master, mandato a se stessi o approvazioni fittizie.

## Esempio multiruolo P-MD
Progetto P2, fonte organizzativa O1 rev.1: D dirige e assegna a R la responsabilità del componente; R può decidere modifiche interne entro il budget assegnato, non pubblicare né assegnare lavoro ad altri ambiti. R usa una chat C per analisi; C non assume decisioni riservate a R. Agente autonomo A riceve da R facoltà di eseguire test, in virtù di una delega che consente tale assegnazione. S gestisce altro componente. D conserva la decisione sulle interfacce comuni.

| ID | Oggetto | Responsabile | Stato | Fonte |
|---|---|---|---|---|
| T1 | Componente | R | in corso | piano rev.2 |
| T2 | Test componente | A | concluso | E2 rev.2 |

M1: D conferisce a R risultato T1, facoltà di modifica interna e assegnazione dei test, riserva pubblicazione e interfacce, criterio test positivo e accettazione di D. M2: R conferisce ad A test T2, nessuna pubblicazione. E2: test positivo sulla revisione 2; accettazione T1 pendente. La pubblicazione è già riservata: non registrare una revoca fittizia. D3: D revoca soltanto la facoltà di assegnare nuovi test, efficace rev.3; D3 precisa che M2 già conferito resta valido. Checkpoint rev.3: T1 in corso, T2 concluso, accettazione pendente, prossimo atto modifica interna consentita; nuovi incarichi test non consentiti. Una proposta di miglioramento interno è decisa da R; una modifica dell'interfaccia è coordinata da D. Fonti necessarie per A: M2, criterio e revisione del componente; O1 e D3 da consultare quando incidono sulla vigenza delle facoltà. Nessuna inferenza di permesso da accesso tecnico.

## Riscontro dei casi
| Caso | Input sintetico | Esito atteso e riscontro nelle bozze | Esito analitico |
|---|---|---|---|
| CB01 | M1 consente analisi e test; analisi finita | Test senza nuovo gate, 01 M04–05 | Coperto |
| CB02 | Autorità competente modifica M1 | Efficacia secondo condizioni, coordinamento senza ratifica doppia, 01 | Coperto |
| CB03 | Revoca sola pubblicazione su tre facoltà | Residuo analisi/test se determinabile, 02 facoltà | Coperto |
| CB04 | T1 passa R1→R2 | ID invariato, storico assegnazione, 02 identità | Coperto |
| CB05 | R1 indisponibile a metà T1 | Ricostruire mandato, prove, residui e facoltà, 01 continuità | Coperto documentalmente |
| CB06 | Coordinatore indisponibile, due mandati attivi | Ricostruzione governo e validazione prima della ripresa delegata, 01 | Coperto documentalmente |
| CB07 | Storico autorizzativo incompleto | Lacuna esplicita, nessuna invenzione, 01–02 | Coperto |
| CB08 | Attività pianificata senza facoltà dimostrabile | Non iniziare atto riservato, 01–02 | Coperto |
| CB09 | Due fonti competenti incompatibili | Conflitto, sospensione atto, no precedenza temporale, 02 | Coperto |
| CB10 | Test positivo, accettazione pendente | Dimensioni indipendenti, 02 | Coperto |
| CB11 | Documento privato leggibile | Divulgazione non implicita, 01 M12 e 03 | Coperto |
| CB12 | Unico titolare | Nessun ruolo o gate artificiale, 01 | Coperto |
| CB13 | Prosecuzione con contesto vigente | Consultare delta pertinente, 01 e 03 | Coperto |
| CB14 | Ripresa dopo revoca | Verificare vigenza e variazioni prima dell'atto, 01–02 | Coperto |
| CB15 | Proposta interna entro facoltà | Decisione locale o autorità delegata, 01 | Coperto |
| CB16 | Proposta con impatto su altro ambito | Coordinamento senza doppia approvazione, 01 | Coperto |
| CB17 | Chat propone, responsabile umano decide | Esecuzione distinta da autorità, 01 | Coperto |
| CB18 | Agente autonomo ha facoltà esplicita | Nessun gate umano aggiuntivo salvo vincoli applicabili, 01 | Coperto |

## Tracciabilità R01–R12
R01 CB04; R02 CB02/17; R03 CB01/15; R04 CB03/08/18; R05 CB02/03; R06 CB10; R07 CB09/14; R08 CB05; R09 CB05/06; R10 CB07/09; R11 CB11; R12 CB12/13. Tutti hanno riscontro concettuale, non validazione indipendente. Caso reale D50: proposta di Daniele a PM00, coordinamento e integrazione PM01; se emersa internamente a PM01, decisione entro facoltà o richiesta a Daniele senza gate PM00, salvo impatti trasversali. Nessuna modifica di autorizzazioni deriva da questo esempio.
