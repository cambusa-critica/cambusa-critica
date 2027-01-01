# Stato del progetto e decisioni (per riprendere il lavoro)

Ultimo aggiornamento: 26 dicembre 2026.

Questo documento riassume le decisioni prese durante il rilancio di Cambusa Critica (dicembre 2026), il
lavoro fatto e ciò che resta da fare. Le decisioni sui **contenuti** (ricette, soglie, testi) sono in
[`revisione-contenuti.md`](revisione-contenuti.md).

## Obiettivi del rilancio

1. Rivedere contenuti, grafica e funzionalità della vecchia app Qt (versione 3.1, 2014-2019).
2. Tornare su Google Play (l'app era stata rimossa).
3. Forse iOS, se non costa troppo: per ora basta la web app installabile (PWA) anche su iPhone.
4. Codice pubblico su GitHub.
5. Una web app per il computer.
6. Poter sviluppare e provare tutto in locale.

## Scelte tecniche

- **Riscrittura** come web app (Vite + React + TypeScript, react-router con HashRouter) installabile e
  offline (vite-plugin-pwa). Niente Qt 6.
- **Android** con Capacitor 9, che impacchetta la stessa web app (`app/android/`).
- **Dati** in JSON in `data/`: sono la fonte di verità. `tools/check_data.py` ne controlla la coerenza
  (gira anche in CI). `tools/extract_qml_data.py` è servito una volta sola, per estrarli dalla 3.1.
- **Algoritmi della 3.1 portati** e corretti dove erano sbagliati (`app/src/lib/`): dosi per branca, sesso
  e attività (`dosi.ts`), lista della spesa (`spesa.ts`), generatore di menù (`genera.ts`), valutazione su
  100 (`valuta.ts`).
- **Nessun dato raccolto**: tutto resta nel `localStorage` del dispositivo (prefisso `cc:`). I menù si
  esportano e importano come file `*.cambusa.json`.
- **Licenze**: codice GPL-3.0 (`LICENSE`), contenuti CC BY-NC-SA 4.0 (`LICENSE-CONTENT.md`), titolare
  "Cambusa Critica contributors".
- **Pubblicazione**: GitHub Actions (`.github/workflows/ci.yml`) controlla i dati, lancia i test, pubblica
  il sito su GitHub Pages (https://cambusa-critica.github.io/cambusa-critica/) e compila l'APK di prova.

## Funzioni della versione 4.0.0

- Ricette con dosi per il gruppo, kcal (tabelle CREA e, dove mancano, USDA), costo a porzione, allergeni, vegetariana e senza
  glutine; filtri per categoria, forno, route, stagione, vegetariane, allergeni.
- Menù modello (6) con valutazione e lista della spesa; "Personalizza" li copia tra i propri menù. La pagina si apre sul menù:
  descrizione e valutazione sono righe apribili, le persone per le dosi si cambiano sopra la spesa.
- Crea menù: generatore che sceglie il migliore tra 30 candidati (voto tipico 85-95).
- I miei menù: più menù salvati, modificabili piatto per piatto, rigenerabili, esportabili e importabili.
  Un piatto si può **ripetere in tutti i giorni o a giorni alterni** (⇉, come "Sempre/Alterni" della 3.1,
  ora per ogni pasto). La ricetta aperta dal menù usa il gruppo del menù e ha "← Torna al menù", che
  riporta allo stesso punto della pagina.
- Gruppo: branca, attività, numero di partecipanti (dal 15/12/2026, prima maschi/femmine), **di cui vegetariani e di cui celiaci**. Ci sono alternative
  vegetariane per i piatti con carne o pesce, e prodotti senza glutine nella spesa.
- Lista della spesa totale o del giorno, per reparto, con spunte, **costo stimato** (prezzi modificabili) e
  **Condividi** su WhatsApp e Telegram.
- Energia e pesi (dalla 3.1): kcal a persona di ogni giorno del menù (🔥) e di ogni ricetta con le dosi del
  gruppo; peso degli ingredienti di una ricetta (🎒, per la route) e acqua per cucinarla; peso della spesa.
  Nella spesa, la nota della 3.1 sugli scarti ("non ricordarmelo").
- Stampa: pagina con menù, spesa totale e spesa di ogni giorno (a scelta), da stampare o salvare in PDF;
  nell'app Android, dove la stampa non c'è, si condivide come file HTML da aprire nel browser.
- Proponi una ricetta: anche i gruppi alimentari (frutta, legumi…), che servono al voto.
- Strumenti: calendario di frutta e verdura di stagione, Mangiare sano (WCRF 2018, Codice europeo contro il
  cancro 5ª ed.), Spesa critica.
- Proponi una ricetta: modulo che prepara la mail a cambusecritiche.ricette@gmail.com.

### Novità della 4.0.1 (20/12/2026)

- La home mostra subito i menù recuperati dalla 3.1 (prima bisognava passare da «I miei menù»).
- Android: «Stampa o salva in PDF» con la finestra di stampa del telefono, al posto della condivisione di un file HTML.
- Valutazione: i criteri «al massimo» (carne rossa, affettati, dolci…) nei campi brevi non sono più troppo severi.
- «Mostra nel menù»: dalla valutazione si vedono i giorni e i piatti da cambiare, con proposte di ricette.
- 15 ricette nuove (203 in tutto), 16 ricette impegnative solo a mano, fragole e nespole di nuovo automatiche.
- Il segno sulle ricette e l'opzione del menù valgono solo per il **forno** (prima «forno/elettricità»).
- Controllo di sicurezza e integrità prima della pubblicazione (20/12/2026):
  - i menù letti dal dispositivo o da un file vengono controllati campo per campo (`cleanMenu`/`cleanOpts` in
    `mioMenu.ts`): un file danneggiato non blocca più l'app; se una pagina va comunque in errore compare
    «Qualcosa è andato storto» con il ritorno alla home (`ErroreApp.tsx`);
  - le alternative vegetariane scelte in automatico si **fissano** nel menù salvato (`slot~vegauto` =
    "piatto>alternativa", in `dieta.ts`): una versione nuova con più ricette non le cambia più. Si ricalcolano se
    cambia il piatto, le date o le opzioni del menù. Non vanno nei file esportati;
  - permessi minimi nelle procedure di GitHub, tolto l'accesso all'archivio condiviso dal FileProvider di Android,
    tolto dal repository un profilo del browser finito lì per errore il 14/12.

### Novità della 4.1.0 (26/12/2026, non ancora su Google Play)

- **Ricette personali** («Scrivi una ricetta tua», `personali.ts`, `gruppi.ts`, `pages/Scrivi.tsx`): regole in
  `revisione-contenuti.md` §6.1.
  - Stanno in `cc:mie-ricette`, **fuori da `RECIPES`**: generatore, alternative vegetariane automatiche e suggerimenti leggono solo
    `RECIPES`, quindi non possono proporle. Nei menù si trovano con `recipeById` (id `mia-…`) e si scelgono a mano, nel gruppo «Le
    mie ricette» delle tendine. Contrassegno «mia» nei menù, «ricetta personale» nella stampa.
  - Il formato dei menù salvati non cambia. Una ricetta eliminata ma usata da un menù resta nascosta e il menù la mostra ancora; la
    categoria di una ricetta usata non si cambia; un elenco illeggibile si mette da parte (`cc:mie-ricette-danneggiate-…`).
  - Il file esportato contiene le ricette personali del menù (campo `ricette`, sempre `version: 1`). Provato con il codice della
    4.0.3: apre il file e segnala quei piatti come mancanti; in un menù salvato lascia il posto vuoto e conserva l'id.
- **Codice QR e link per passare un menù** (`passaggio.ts`, `pages/Passa.tsx`, `pages/Importa.tsx`): il menù, compresso, sta nel
  link `#/importa/<dati>`, che non arriva a nessun server. Dal computer al telefono si inquadra il codice con la fotocamera; dal
  telefono al computer si manda il link. L'app non usa la fotocamera e non chiede permessi nuovi.
  - Su un telefono Android la pagina propone «Apri nell'app» (`intent://`, schema `cambusacritica`, serve la 4.1) o «Salva in
    questo browser». Il menù si salva solo dopo il tocco. **Da provare su un telefono vero.**
  - Un campo di 14 giorni sta in un codice che si legge bene (provato nei test con un lettore di QR); un menù con molte ricette
    personali può non starci: allora restano il link e il file.
- **Avvertenze su celiachia e allergie** (richieste il 26/12/2026): ricette e menù **non sono pensati per celiaci**, l'app fa solo un
  filtro sugli ingredienti. Testo completo in Info (`/info?vai=allergie`); avviso (`AvvisoCeliaci.tsx`, `AVVISO_CELIACI` in `dieta.ts`)
  in Crea, menù, spesa, ricetta, stampa e testi condivisi quando nel gruppo ci sono celiaci, e nel filtro «Senza: glutine».
  Di una ricetta non si scrive più «Senza glutine» ma «Ingredienti che non dovrebbero contenere glutine». Lo stesso in Menù CreAttivi.
- **Testata su computer** come in Menù CreAttivi: logo più grande, allineata alla colonna della pagina, icona sopra ogni voce. Sul
  telefono non cambia.
- **«Crea un menù» a passi anche su computer**, in colonna come sul telefono: una domanda aperta alla volta, le altre riassunte.
- Corretto: file esportati e link non contenevano le alternative vegetariane scelte in automatico, e chi importava il menù poteva
  vederne di diverse. Ora ci sono (chiavi `…~vegauto`); le versioni precedenti le ignorano e le ricalcolano, come prima.
- Corretto: i testi condivisi dall'app Android finivano con l'indirizzo `https://localhost/` invece di quello del sito.
- 30 ingredienti nuovi o completati e gruppo alimentare per ogni ingrediente.
- Correzioni da Menù CreAttivi: brodo mancante in tre risotti, «controlla l'etichetta» secondo l'ABC della dieta del celiaco (AIC).

### Novità della 4.0.3 (22/12/2026)

**In produzione su Google Play dal 22/12/2026.** La 4.0.2 è stata solo nel test interno.
- **Spunte della spesa collegate** (`spunte.ts`): quello che si prende in un giorno si toglie dalla spesa totale, che mostra
  quanto manca e «già presi … su …»; una voce spuntata nel totale risulta presa in tutti i giorni, e viceversa. Se la
  quantità aumenta manca solo la differenza; se un piatto cambia giorno la spesa fatta resta valida. Per i q.b. la voce è
  presa nel totale quando lo è in ogni giorno. Costo e peso restano quelli di tutto il campo.
- Si salva in `cc:spesa-presa-…` (quantità presa per voce e per giorno); le spunte delle versioni precedenti
  (`cc:spunte-…`) si riprendono alla prima apertura.
- «Condividi» la spesa: per le voci prese in parte indica solo quanto manca.
- «Condividi» e «Stampa» con icona e forma diversa dalle schede Menù / Spesa (classe `.tab.azione`).
- Regola grafica in tutta l'app: i pulsanti che **fanno qualcosa** sono rettangoli arrotondati, quasi tutti con icona (`.mini`,
  `.primary`, `.tab.azione`); schede, giorni e filtri, che **scelgono cosa vedere**, sono a pillola (`.tab`, `.chip`, `.day-chip`).
- Spesa del giorno: il giorno si sceglie con la stessa striscia della scheda Menù (`DayChips.tsx`), non più con la tendina.
- Ricetta: tempo, kcal e peso in una riga leggera sotto la categoria, al posto della fascia gialla; al tocco si aprono i dettagli.
- «Proponi una ricetta»: sistemate le caselle «Serve il forno» e «Adatta alla route», che erano fuori posto.

### Novità della 4.0.2 (22/12/2026)

Sostituisce la 4.0.1 su Google Play (AAB rifatto il 22/12/2026 con le ultime novità):
- Stampa su Android: i due pulsanti non si sovrappongono più.
- Menù modello di Cologno e Segrate: descrizione nuova (sperimentati al campo, premiati al concorso 2016).
- Web app: sezione «Sul telefono e senza rete» (con il badge ufficiale di Google Play), titolo e anteprima per i motori di ricerca, mappa del sito.
- Manuale ATS 2016 in `materiale/`, scaricabile da «Cos'è Cambusa Critica» e da «Mangiare sano» («Per approfondire»).
- Voto: soglie verificate sul testo ufficiale CREA 2018; patate al massimo 2 a settimana, uova al massimo 3.
  Il generatore resta nei limiti di carne, dolci, uova, formaggio e patate (vedi revisione-contenuti §1.1.1).
- Correzioni dopo la revisione del 22/12/2026:
  - spunte della spesa separate per ogni giorno e per il totale (prima si copiavano da una scheda all'altra); se dopo
    la spunta la quantità aumenta, la voce torna da prendere;
  - con l'app aperta in due schede del browser i menù non si sovrascrivono più: ogni modifica parte dall'elenco salvato
    in quel momento (`updateMenus` in `mioMenu.ts`) e le schede si aggiornano tra loro;
  - un elenco di menù illeggibile si mette da parte (`cc:miei-menu-danneggiati-…`) invece di essere sostituito;
  - aglio: al massimo 1 spicchio ogni 10 persone per piatto; aglio e olio non calano più nei gruppi grandi;
  - «Crea un menù» non ripropone le date di un campo passato;
  - **frigo** (deciso il 22/12/2026): icona e filtro «Senza frigo» sulle ricette, opzione «C'è il frigo» in «Crea un
    menù» (chi fa la spesa ogni giorno può lasciarla anche senza frigo), nessuna ricetta da frigo tra
    quelle proposte in route. Si ricava dal campo `frigo` degli ingredienti: `false` per stagionati, uova, latte a
    lunga conservazione e lievito. I menù già salvati valgono come «con il frigo»;
  - «Crea un menù»: accanto a ogni spunta un pulsante ⓘ spiega come la usa il generatore;
  - «controlla l'etichetta» per i prodotti confezionati che possono contenere glutine o altri allergeni (campo
    `etichetta` degli ingredienti: brodo, affettato, salsiccia, cioccolato, curry), al posto di «Senza glutine»;
  - avviso su iPhone e iPad: senza installare la web app, Safari può cancellare i menù dopo 7 giorni senza uso;
  - 6 secondi con prodotti in scatola e 5 piatti unici con cous cous o bulgur per la route (214 ricette in tutto), con il campo `solo_route`: il generatore li
    propone solo in route. Lenticchie al pomodoro: 120 g di lenticchie in scatola (prima 50 g, dose da secche);
  - le ricette rinominate con un alias restano nei file esportati e nel menù in modifica.
- **Cereali integrali** nel voto: contano i giorni con qualcosa di integrale, pane compreso (più di 6 a settimana: 10 punti; più
  di 4: 7). Il gruppo `CEREALI` delle ricette vale ora solo per gli integrali e si ricava dal campo `integrale` degli
  ingredienti (lo controlla `check_data.py`).
- **Pane integrale**: con la spunta si sceglie se solo a cena o sempre (opzione `pane`; se manca vale «solo a cena»).
- **Menù di Cologno e Segrate**: pane integrale fatto in casa al posto di quello bianco in 4 pasti e in 1 (voti 80 e 82, come
  prima della nuova regola), con una nota nella descrizione.
- **Pasta integrale**: spunta in «Crea un menù» (in tutti i piatti di pasta, o in uno sì e uno no) e sotto ogni piatto di pasta
  nel menù in modifica. La scelta sta nel giorno (`slot~int` = "si", vedi `integrale.ts`), anche nei file esportati; le
  ricette non si duplicano.
- «Crea un menù» con le icone: branche a riquadri (anche dove si modifica il gruppo), con i disegni
  rifatti a tratto in `BrancaIcon.tsx` (Co.Ca.: i tizzoni), spunte di «Cucina e preferenze», pasti con le stesse icone dei menù.
- Elenco delle ricette: accanto a ognuna solo le icone di forno e frigo; stagione, route e vegetariane si scelgono con i
  filtri (lo zaino è l'icona del peso).

### Grafica 4.0 (approvata il 17/12/2026)

- Home con i menù recenti e quattro riquadri; guida «Come funziona» aperta solo al primo avvio.
- Menù in consultazione (predefinita) o in modifica, con salvataggio automatico, «Annulla modifiche» e «Salva» (in alto e nella barra in basso; conferma e torna alla consultazione); giorni in
  striscia con vista «Tutti» / «Un giorno» e scorrimento laterale.
- «Crea un menù» a passi sul telefono; valutazione con «troppo» / «troppo poco» e spiegazione dietro ⓘ.
- Ricetta: tempo, kcal e peso in una riga (dettagli al tocco); in consultazione dosi per il gruppo dell'ultimo
  menù, con «Ricalcola dosi».
- Logo: disegno della 3.1 in nero pieno con faccia pensosa, sorgente `app/assets/logo.svg`; `tools/icone.py`
  rigenera icone, schermate di avvio e immagini per lo Store.
- Video promozionale: `store/video/` (vedi `store/scheda.md`).

## Come lavorare in locale

Serve Node.js **24** (la riga di comando di Capacitor 9 lo richiede; per la sola web app basta il 22).

```
cd app
npm install
npm run dev            # http://localhost:5173, anche dal telefono sulla stessa rete Wi-Fi
npm test               # test automatici (vitest)
npm run build          # sito in app/dist
node ../tools/smoke.mjs dist   # prova di fumo: visita tutte le pagine in Chrome headless (anche in CI)
python3 ../tools/check_data.py   # dopo ogni modifica a data/
```

App Android (serve anche Android Studio o l'SDK Android, con JDK 21):

```
npm run build:android  # build web per Capacitor + copia in app/android
npm run android:apk    # APK di prova in app/android/app/build/outputs/apk/debug/
npx cap open android   # apre il progetto in Android Studio (emulatore, telefono via USB)
```

Senza SDK in locale: ogni push su `main` produce l'APK di prova su GitHub Actions. Lo trovi nella
pagina dell'esecuzione, sezione **Artifacts**, alla voce `cambusa-critica-debug-apk`.

## Regole per gli sviluppi

- **Compatibilità con i menù salvati.** Ogni nuova versione dell'app deve continuare a leggere i menù che gli
  utenti hanno salvato sui propri dispositivi (memoria del browser o dell'app) e i file `.cambusa.json` esportati.
  - I menù salvati contengono l'**id** di ogni ricetta, ricavato da categoria e nome (`primo--pasta-alla-vesuviana`).
    Se una ricetta cambia nome o categoria, o viene accorpata a un'altra, il vecchio id va aggiunto in
    `data/alias-ricette.json` con il nuovo id. Una ricetta pubblicata non si elimina senza alias.
  - Le ricette personali ricordano gli ingredienti per **nome**: un ingrediente pubblicato non si toglie e non si rinomina senza
    un rimando in `data/alias-ingredienti.json`; quelli nuovi vanno in `data/ingredienti-pubblicati.json`.
  - Ogni ricetta nuova va aggiunta a `data/ricette-pubblicate.json`: `tools/check_data.py` e i test lo segnalano.
    Si aggiunge **solo in coda, senza riordinare**: i link e i codici QR indicano i piatti con la posizione in quell'elenco.
  - I **link dei menù** già mandati devono continuare ad aprirsi: per cambiare il formato si usa un nuovo numero iniziale in
    `passaggio.ts`, continuando a leggere il vecchio.
  - Le chiavi dei pasti (`data/meal_slots.json`) e i campi dei menù salvati non si rinominano. Un campo nuovo deve
    avere un valore predefinito; un cambio di formato richiede una migrazione in `loadMenus` / `importMenu`
    (`app/src/lib/mioMenu.ts`), come già fatto per il vecchio gruppo "maschi e femmine".
  - I menù della **versione 3.1** (app Qt) restano sul telefono dopo l'aggiornamento, nel file delle impostazioni
    Qt (`files/.config/Unknown Organization/libCambusaCritica.so.conf`). Al primo avvio l'app Android li cerca e li
    importa una volta sola (`app/src/lib/legacy31.ts`, `importa31.ts`, avviso in `components/Avviso31.tsx`). La 3.1
    salvava la posizione del piatto nei suoi elenchi, non il nome: `data/legacy-3.1.json` è la tabella posizione →
    ricetta, una fotografia della 3.1 da non riordinare (si aggiorna solo se una ricetta viene rinominata).
  - `app/src/lib/compatibilita.test.ts` prova a leggere esempi dei formati già pubblicati (`app/src/lib/fixtures/`).
    Quegli esempi non vanno mai modificati per far passare i test: se un test fallisce, serve una migrazione.
    Quando cambia il formato, si aggiunge un nuovo esempio accanto a quelli vecchi.

## Google Play: piano

- **Stesso identificativo** della 3.1: `org.qtproject.example.CambusaCritica`. La 3.1 aveva versionCode 24.
  La nuova ricava il versionCode dal `package.json` (4.0.0 → 40000).
- **Firma**: dal 16/12/2026 l'app usa la **Firma dell'app di Play**. Google custodisce la chiave di firma
  originale della 3.1; noi firmiamo i pacchetti solo con una **chiave di caricamento**, che Google può
  reimpostare se va persa. Nessuna chiave va **mai** nel repository (vedi `.gitignore`).
  Impronte SHA-256 (verificate in Play Console il 18/12/2026, Protetto con Play → Firma dell'app):
  - chiave di firma dell'app (custodita da Google, serve per `assetlinks.json`):
    `A2:CD:B6:43:40:94:95:9A:CB:1E:C6:38:E6:7B:D8:88:57:0E:3B:54:AB:7F:9D:F6:9F:90:47:C4:C9:73:61:21`;
  - chiave di caricamento (`release.yml` la stampa a ogni rilascio):
    `C3:6F:11:56:B8:A4:49:00:75:BF:E5:96:CB:0E:98:28:55:C6:0D:1A:ED:5A:66:AD:C5:F1:64:20:A5:ED:A5:FE`.
- **Rilascio**: il workflow `release.yml` (Actions → "Rilascio Android" → Run workflow, oppure un tag
  `v4.0.0`) produce l'AAB firmato con la chiave di caricamento. Il file si chiama `cambusa-critica-release-aab`
  e si carica a mano nella Play Console. Secrets richiesti: `CC_UPLOAD_KEYSTORE_B64` (archivio PKCS12, alias
  `upload`, in base64) e `CC_UPLOAD_KEYSTORE_PASSWORD`. In locale Gradle legge invece
  `app/android/keystore.properties` o le variabili `CC_KEYSTORE_FILE`, `CC_KEYSTORE_PASSWORD`, `CC_KEY_ALIAS`,
  `CC_KEY_PASSWORD`.
- **Da preparare per la scheda**:
  - informativa privacy: `app/public/privacy.html`, online su https://cambusa-critica.github.io/cambusa-critica/privacy.html;
  - modulo "Sicurezza dei dati" con "nessun dato raccolto";
  - pubblico di destinazione: adulti (capi scout);
  - screenshot, descrizione e classificazione dei contenuti;
  - target API: lo richiede Google (Capacitor 9 usa già targetSdk 37, minSdk 26 = Android 8).
- **Account**: riattivato a dicembre 2026. Avvisi aperti: app rimossa per il modulo "Sicurezza dei dati" mancante
  e target API troppo vecchio (la 3.1). Si risolvono compilando il modulo e pubblicando la 4.0.

## Limiti noti dell'app Android (da verificare su telefono)

- **Importazione dei menù della 3.1**: il percorso del file è dedotto dal codice di Qt 5.8, non ancora visto su un
  telefono. Prova: installare l'APK originale della 3.1 (cartella privata `Upload 3.1`, firmato con la chiave
  originale), salvare due menù, poi aggiornare alla 4.0 dal canale di test interno di Google Play (firmata da Google
  con la stessa chiave). Un APK di prova della CI non va bene: ha un'altra firma e non si installa sopra la 3.1.

- `window.print()` non funziona nella WebView: dalla 4.0.1 la stampa usa un piccolo plugin nativo
  (`StampaPlugin.java`, PrintManager di Android) che apre la finestra di stampa con "Salva come PDF".
- Provato dall'utente su telefono (14-15/12/2026): l'APK si installa; Condividi, importa/esporta e i link
  funzionano. Corretti dopo la prova: l'intestazione finiva sotto la barra di stato (ora padding con
  `env(safe-area-inset-top)`, Capacitor 9 lascia la WebView a tutto schermo) e il tasto "indietro" chiudeva
  l'app (ora `@capacitor/app` torna alla pagina precedente). Da riprovare sul telefono.

- **Tasto «indietro» e link dei menù con avvio lento** (28/12/2026): Capacitor toglie gli ascoltatori dei plugin quando la
  pagina comincia a caricarsi, e su un telefono lento lo fa dopo che l'app è partita. Per ogni evento di `@capacitor/app`
  si usa `keepListening` (`lib/ascolta.ts`), mai `App.addListener` da solo. Prima di un rilascio lanciare a mano
  «Prova Android su emulatore» (Actions): prova questi casi su Android 13 e 16.

- **Tema scuro** (28/12/2026): Info → «Aspetto» (Chiaro, che dal 31/12/2026 è quello di partenza, Scuro, Automatico; `lib/tema.ts`, memoria `cc:tema`). Tutti i colori
  sono variabili in cima a `index.css`: un colore nuovo va messo nei due blocchi, mai scritto a mano nelle regole. Le stampe
  e il codice QR restano sempre chiari. `smoke.mjs` controlla il contrasto dei testi (4,5:1) nei due temi; il tema chiaro è
  stato scurito di poco (grigi, arancioni, mesi fuori stagione) per rispettarlo.

## Statistiche della web app

- Nessun contatore di visite nell'app (scelta del 20/12/2026: niente tracciamento). Si usa solo **Google Search
  Console** (account del progetto), proprietà «Prefisso URL» `https://cambusa-critica.github.io/cambusa-critica/`,
  verificata con il file `app/public/google83c2ddac03d0d7c5.html`: **non cancellarlo**, o la verifica decade.

## Da fare / in sospeso

- **Account Google Play di tipo «Personale»** (deciso il 20/12/2026 di lasciarlo così per ora): Google mostra
  sullo Store il nome legale del titolare, il paese e l'email dello sviluppatore; indirizzo e telefono no, perché
  l'account è «non commerciante» e l'app non guadagna. Per non mostrare il nome serve un account «Organizzazione»
  intestato a un ente (con codice D-U-N-S) e il trasferimento dell'app, che mantiene utenti, recensioni e chiave.
- **Aprire il link di un menù direttamente nell'app Android** (facoltativo): oggi si passa dal browser e da «Apri
  nell'app». Con gli App Links si salterebbe un passaggio, pubblicando `.well-known/assetlinks.json` su
  `cambusa-critica.github.io` (un repository apposta) con l'impronta della chiave di firma di Google.
- **Contenuti**: vedi `revisione-contenuti.md`. In particolare:
  - le 4 ricette proposte dagli utenti e 12 nuove ricette sono state inserite il 19-20/12/2026 (203 ricette);
  - varianti vegetariane dei pranzi al sacco e trapper, prezzi indicativi e abbinamenti CREA da rivedere;
  - frequenze CREA 2018 da verificare sul testo ufficiale.
- **Tolleranza nel voto per i campi** (da pensare, nessuna proposta ancora): le soglie CREA sono giuste in
  generale, ma al campo sono normali e a volte inevitabili i panini con affettato per le gite. L'importante è
  ridurli al minimo come numero di giorni. Possibili strade: non contare l'affettato del pranzo al sacco, o
  contare i giorni con affettato invece delle porzioni.
- **Campi tipici** (indicati il 22/12/2026), da usare nelle prove del generatore: estivo E/G 14 giorni, estivo L/C 7,
  route estiva 7-8, invernali 4; più di 100 persone è improbabile. Con queste durate i menù generati prendono 98-100.
- **Tecnico**:
  - 4 vulnerabilità "moderate" segnalate da `npm audit` nelle dipendenze di build (workbox): non
    finiscono nell'app.
