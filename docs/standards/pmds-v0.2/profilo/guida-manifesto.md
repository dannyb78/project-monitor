> **D37:** documento informativo d’accompagnamento ai file macchina. Le regole contrattuali prevalgono su questa guida. I file macchina descrivono una proposta di interscambio ratificata, non la capacità di un lettore già implementato.

# Profili, dizionari e manifesto — stato D36

## Separazione obbligatoria

- `alias_valori_effettivi_v0.1.json`: inventario di sorgente accertato sulla versione sorgente v0.1 verificata (identificativi conservati nell’archivio privato di provenienza). Le forme italiane sono alias effettivamente costruiti dal codice per ciascun valore canonico; non attestano la capacità di leggere tutte le forme Markdown GFM.
- `alias_intestazioni_v0.2_candidato.json`: **proposta** da PM01.03 D, non inventario del lettore. Le firme delle tabelle delimitano il significato di colonne ambigue come Evidenza. Non modificare la lettura v0.1.
- `manifesto.schema.json` e `manifesto.example.json`: sintassi JSON Schema proposta; validazioni di policy, univocità delle capability, intersezione dei confini e prove effettive **non** sono esprimibili interamente nello schema e richiedono validazione semantica.

## Vincoli di coerenza aggiuntivi

Nessun lettore deve dichiarare `supported` senza prova pertinente associata alla versione e alla coverage dichiarate. `not_evaluated` non rappresenta una certificazione negativa, `partial` non implica la copertura di un campo non elencato. Un profilo di scambio non concede accessi; autenticazione, uso e divulgazione restano controlli esterni. CapabilityId duplicato, scope sovrapposto incompatibile, percorso fuori allowlist, fonte senza competenza o manifesto privo di riferimento verificabile per una capability supported sono invalidità semantiche.

Valori v0.1 come `accettata con riserva` devono essere preservati nel percorso storico; E3 `accepted` richiede pronuncia esatta e non deriva dal valore legacy aggregato. I test C confrontano la semantica, non il testo dell'interfaccia.
