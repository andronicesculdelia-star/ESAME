# Schema dei dati — eventi

## Scopo e sorgente

Il foglio contiene gli appuntamenti del J2 Tour 2027 mostrati nella pagina `eventi.html`.

- **Sorgente curata:** foglio Google pubblicato come CSV: [J2 Tour 2027](https://docs.google.com/spreadsheets/d/e/2PACX-1vTFScPi57NXbQlw1VxL6i26yQWZI5RNPsOyh89IFL_bkeeMm7kmYD2XnsbAdCF_leXP6EX58IaYYk2l/pub?gid=0&single=true&output=csv).
- **Fonte di verifica dei singoli eventi:** pagina TicketOne collegata nei campi `ticket_url` e `source_url`.
- **Responsabile dell’aggiornamento:** autrice del progetto. Deve verificare le informazioni sulle pagine TicketOne e aggiornare `verified_at` quando ricontrolla una riga.
- **Formato:** CSV UTF-8 con intestazione; una riga per appuntamento. I campi contenenti virgole vanno racchiusi tra virgolette secondo il formato CSV.
- **Righe attualmente pubblicate:** 6.
- **Licenza:** il foglio è una raccolta editoriale del progetto e non dichiara una licenza esplicita di riutilizzo. Le pagine TicketOne sono citate come fonte; verificare i termini applicabili prima di una pubblicazione definitiva.

## Entità e campi

| Campo | Tipo | Obbligatorio | Vincoli e significato |
| --- | --- | --- | --- |
| `id` | stringa | sì | Identificatore univoco e stabile dell’appuntamento; chiave primaria. |
| `tour` | stringa | sì | Nome del tour, attualmente `J2 TOUR 2027`. |
| `artist` | stringa | sì | Nome dell’artista, attualmente `Lazza`. |
| `date` | data ISO `YYYY-MM-DD` | sì | Giorno locale del concerto; usato per ordinare gli eventi. |
| `time` | ora `HH:MM` | sì | Orario locale nel formato 24 ore. |
| `city` | stringa | sì | Città mostrata nella scheda. |
| `venue` | stringa | sì | Nome della venue, eventualmente con località aggiuntiva. |
| `ticket_url` | URL HTTPS | sì | Collegamento TicketOne per dettagli e biglietti. |
| `source_url` | URL HTTPS | sì | Collegamento alla fonte consultata per verificare data e venue; attualmente la scheda TicketOne. |
| `verified_at` | data ISO `YYYY-MM-DD` | sì | Data dell’ultima verifica manuale della riga. |

Il codice controlla la presenza delle colonne e dei valori, l’univocità di `id`, il formato delle date e dell’ora e che entrambi gli URL puntino a TicketOne. I record vengono creati con API DOM e testo non interpretato come HTML.

## Relazione logica

Il CSV è denormalizzato: `tour` si ripete in ogni riga. Concettualmente, più eventi appartengono a un tour; la relazione diventa una chiave esterna `tour` se le entità fossero separate in tabelle.

```mermaid
erDiagram
    TOUR ||--|{ EVENTO : include
    TOUR {
        string nome PK
    }
    EVENTO {
        string id PK
        string tour FK
        string artist
        date date
        string time
        string city
        string venue
        string ticket_url
        string source_url
        date verified_at
    }
```

## Presentazione e stati

`eventi.js` legge il CSV usando Papa Parse dalla CDN di cdnjs. Le schede mostrano nome del tour, città, data, venue, orario, attribuzione TicketOne e collegamento ai biglietti. La pagina espone messaggi per caricamento, assenza di eventi ed errori di rete o validazione; l’errore non impedisce l’uso delle altre pagine.

## Manutenzione

Per aggiungere o modificare una data, aggiornare il foglio senza rinominare o riordinare le intestazioni, verificare i link, conservare un `id` stabile per l’evento e impostare `verified_at` alla data del controllo. La pagina legge il foglio pubblicato al caricamento; non occorre copiare le righe nel codice.
