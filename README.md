# OK ZZALA — sito dedicato a Lazza

## Il progetto

OK ZZALA è un progetto didattico per il corso “Ipermedia e AI” del Politecnico di Torino. Riunisce in un unico sito informazioni sul percorso di Lazza, la sua musica, gli eventi dal vivo e le edizioni fisiche. È pensato per i fan e per chi vuole scoprire l’artista: permette di esplorare la carriera, trovare uscite e piattaforme di ascolto, consultare le date dei concerti e raggiungere i canali ufficiali per biglietti e prodotti.

Il sito è un prototipo non ufficiale. Non vende prodotti né biglietti e non ospita musica protetta: i link rimandano a piattaforme esterne.

## Pagine

- **Home** (`index.html`): introduzione, selezione musicale e collegamenti alle sezioni.
- **Carriera** (`carriera.html`): timeline delle tappe principali, da completare con informazioni e fonti verificate.
- **Musica** (`musica.html`): uscite, album e link alle piattaforme di ascolto.
- **Eventi** (`eventi.html`): calendario dinamico del J2 Tour 2027, con collegamenti alle pagine TicketOne.
- **Shop** (`shop.html`): catalogo informativo di CD e vinili, con prezzi e disponibilità consultati e collegamenti alle schede Universal Music.

Le pagine condividono menu e foglio di stile (`styles.css`). Il progetto usa HTML, CSS e JavaScript senza framework o compilazione.

## Dati strutturati e aggiornamento

La pagina Eventi legge i dati del tour da un foglio Google pubblicato in formato CSV. Lo script [`eventi.js`](eventi.js) usa Papa Parse per trasformare ogni riga in una scheda, verifica i campi obbligatori e ordina gli appuntamenti per data. La pagina comunica gli stati di caricamento, calendario vuoto ed errore.

- **Sorgente CSV pubblica:** [foglio eventi](https://docs.google.com/spreadsheets/d/e/2PACX-1vTFScPi57NXbQlw1VxL6i26yQWZI5RNPsOyh89IFL_bkeeMm7kmYD2XnsbAdCF_leXP6EX58IaYYk2l/pub?gid=0&single=true&output=csv).
- **Aggiornamento:** chi cura il progetto modifica il foglio, controlla i collegamenti alle fonti e mantiene le intestazioni documentate. La pubblicazione CSV è automatica; il sito riceve le modifiche senza aggiornare il codice.
- **Campi:** `id`, `tour`, `artist`, `date`, `time`, `city`, `venue`, `ticket_url`, `source_url`, `verified_at`.
- **Schema, tipi, vincoli e relazione:** [`dati/SCHEMA.md`](dati/SCHEMA.md).
- **Attribuzione:** ogni evento mostra un link alla relativa pagina TicketOne come fonte per data e venue. La disponibilità dei biglietti può cambiare. Il foglio non specifica una licenza riutilizzabile per i dati: questo aspetto va verificato prima della pubblicazione finale.

## API esterna

La sezione “Altre uscite su Apple Music” di `musica.html` usa l’[iTunes Search API](https://performance-partners.apple.com/search-api), tramite una richiesta di lookup all’artista Lazza (ID Apple `327850974`) con paese `IT`. Lo script [`musica.js`](musica.js) riceve i risultati JSONP, seleziona gli album dell’artista, li ordina per data e mostra fino a sei copertine con titolo, anno e link alla scheda Apple Music. Il dato è aggiornato dal catalogo al caricamento della pagina; i cinque progetti principali restano presentati nella discografia editoriale sopra.

Apple documenta le richieste lookup e l’uso della risposta JSONP per chiamate cross-site. Metadati e copertine sono attribuiti ad Apple Music vicino ai risultati; ogni copertina e pulsante conduce alla relativa scheda. Prima della pubblicazione finale, verificare le condizioni di utilizzo e sostituire il pulsante testuale con il badge ufficiale “Ascolta su Apple Music” disponibile nei [Marketing Tools Apple Music](https://artists.apple.com/support/1117-apple-music-marketing-tools). Sono gestiti caricamento, assenza di risultati, errore di rete e timeout. L’API non richiede una chiave nel codice del sito. La frequenza di caricamento è limitata a una richiesta per visita della pagina.

## Libreria da CDN

La pagina Eventi carica [Papa Parse 5.7.0](https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.7.0/papaparse.min.js) da cdnjs per leggere il CSV nel browser. Il parser gestisce intestazioni e campi CSV tra virgolette (per esempio venue contenenti virgole), permettendo di generare le schede senza incorporare i dati nel markup. Riferimenti: [documentazione Papa Parse](https://www.papaparse.com/docs) · [pacchetto cdnjs](https://cdnjs.com/libraries/PapaParse).

## Identità visiva e accessibilità

La direzione visiva segue la moodboard: fondo bianco, testi neri (`#121212`), rosso (`#D60407`) e gradienti nero-rosso. La homepage usa una variante a fondo nero e testi bianchi, con pulsanti rossi e senza ritratto nella schermata iniziale. I titoli e i pulsanti usano BBH Bartle; il testo usa Nunito, entrambi distribuiti tramite Google Fonts e rilasciati con licenza SIL Open Font License (OFL). [Licenza BBH Bartle](https://github.com/Studio-DRAMA/BBH/blob/main/OFL.txt) · [Licenza Nunito](https://github.com/googlefonts/nunito/blob/main/OFL.txt). I testi sono in maiuscolo, le immagini fotografiche in bianco e nero e le copertine e i prodotti mantengono il colore. L’anteprima dello shop in home presenta due riquadri per CD e vinili; la timeline è verticale e senza riquadri pieni, mentre la pagina Shop usa una griglia regolare divisa per formato.

Le pagine includono lingua italiana, titoli distinti, testo alternativo sulle immagini informative, collegamento per saltare al contenuto e stili di focus visibile. La verifica del contrasto e i controlli sui viewport da 375, 768 e 1280 px sono ancora da completare.

La moodboard e le scelte visive motivate sono in [`progettazione/moodboard.pdf`](progettazione/moodboard.pdf).

## Fonti e licenze

I dati biografici, le date, le immagini e gli altri materiali di terzi devono riportare fonte e licenza nella pagina o qui nel README. Le immagini presenti in `assets/` e i relativi diritti/crediti sono ancora da ricostruire e documentare prima della pubblicazione. I collegamenti a Universal Music Italia e ANSA nella homepage sono riferimenti usati per le informazioni su *SIRIO*; ogni altro contenuto dovrà essere verificato e corredato della propria attribuzione.

## Strumenti AI

- ChatGPT/Codex, modello GPT-6, per confronto con i requisiti, revisione e supporto alla documentazione e al codice.
- Il resoconto delle sessioni è in [`progettazione/resoconto-ai.md`](progettazione/resoconto-ai.md); verrà aggiornato al termine di ogni sessione.

## Pubblicazione

La consegna richiede una repository GitHub pubblica e il sito pubblicato con GitHub Pages. Repository e URL pubblico saranno aggiunti qui quando disponibili.
