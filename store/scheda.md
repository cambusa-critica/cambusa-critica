# Scheda Google Play

Materiale per la scheda dello Store e per i moduli della Play Console. Le immagini sono in questa cartella:

| File | Dove va nella Play Console |
|---|---|
| `icon-512.png` | Icona dell'app (512×512) |
| `feature-graphic.png` | Grafica di primo piano (1024×500). Sorgente: `feature-graphic.html` |
| `screenshots/*.png` | Screenshot per cellulari (1080×1920), nell'ordine dei numeri |
| `screenshots-tablet-7/*.png` | Screenshot per tablet da 7 pollici (1920×1080) |
| `screenshots-tablet-10/*.png` | Screenshot per tablet da 10 pollici (2560×1440) |
| `descrizione-breve.txt`, `descrizione-completa.txt` | I testi qui sotto, pronti da copiare e incollare (sono la fonte: se cambi un testo, aggiorna anche questo file) |

Gli screenshot si rigenerano con `node ../tools/store-shots.mjs dist ../store/screenshots` (per i tablet si
aggiunge cartella e formato, vedi l'intestazione dello script), lanciato dalla cartella `app` dopo `npm run build`.
Caricali **uno alla volta, nell'ordine dei numeri**: tutti insieme, la Play Console li mette in ordine sparso.

## Scheda principale dello Store

**Nome dell'app** (max 30 caratteri)

> Cambusa Critica

**Descrizione breve** (max 80 caratteri)

> Crea in pochi secondi un menù sano per il tuo campo scout con lista della spesa!

**Descrizione completa** (max 4000 caratteri)

> Crea in pochi secondi il menù per il tuo campo scout!
>
> Cambusa Critica è un'app GRATUITA che aiuta capi e cambusieri a preparare un MENÙ SANO ED ETICO per campi, uscite e route, secondo i principi delle Cambuse Critiche: salute, stagionalità, consumo critico e meno sprechi.
>
> CREA UN MENÙ IN POCHI PASSI
> Scegli branca, attività, numero di partecipanti (anche vegetariani e celiaci), giorni e pasti: l'app propone un menù completo e di stagione, che puoi modificare piatto per piatto o rigenerare giorno per giorno.
>
> PUNTEGGIO: IL TUO MENÙ È EQUILIBRATO?
> Ogni menù riceve un voto da 0 a 100 secondo le Linee guida per una sana alimentazione del CREA e le raccomandazioni del WCRF (Fondo Mondiale per la Ricerca sul Cancro). L'app controlla quante volte compaiono i diversi gruppi di alimenti: se ci sono abbastanza frutta, verdura, legumi, pesce e cereali integrali e se non si esagera con carne rossa, affettati e dolci. Vedi subito cosa migliorare. Per ogni giorno del menù e per ogni ricetta trovi anche le calorie (kcal) a persona.
>
> DOSI E LISTA DELLA SPESA
> Le dosi si adattano all'età e all'attività del gruppo. La lista della spesa è pronta per tutto il campo o giorno per giorno, con costo stimato, peso da trasportare e prezzi modificabili. Puoi stampare menù e spesa o condividerli su WhatsApp, Telegram o per e-mail.
>
> OLTRE 200 RICETTE PER I CAMPI
> Colazioni, pranzi al sacco, primi, secondi, contorni, merende: con dosi, ingredienti, preparazione, tempi, kcal, alternative vegetariane e indicazioni per celiaci. Ci sono anche menù modello già pronti per campi estivi e invernali di lupetti e reparto.
>
> STRUMENTI
> • Calendario di frutta e verdura di stagione
> • Consigli per mangiare sano, dalle raccomandazioni internazionali per la prevenzione
> • Guida alla spesa critica: commercio equo, reti di consumo, come leggere le etichette
>
> SEMPLICE E RISPETTOSA
> Senza pubblicità e senza registrazione. Funziona anche senza connessione. Non raccoglie dati: i tuoi menù restano sul telefono, e puoi esportarli e reimportarli.
>
> Hai una ricetta collaudata? Proponila dall'app: la proveremo e, se funziona e rispetta i criteri di Cambusa Critica, la aggiungeremo.
>
> Cambusa Critica è un progetto open source realizzato da volontari del mondo scout, senza fini commerciali. È nato in collaborazione con Cambuse Critiche e con i servizi SMPC e SIAN di ATS Milano, e si è classificato terzo al concorso nazionale eHealth4All 2017. Il codice è su GitHub: github.com/cambusa-critica/cambusa-critica
>
> Disponibile anche come web app da PC: cambusa-critica.github.io/cambusa-critica
>
> Qualcosa non ti convince o hai un suggerimento? Scrivici a cambusecritiche.ricette@gmail.com
>
> Lo staff di Cambusa Critica App

## Note di rilascio della 4.0.3 (max 500 caratteri)

Da incollare nel campo «Note di rilascio» quando si crea la release (test interno e produzione). Chi aggiorna
dal Play Store arriva dalla 3.1, quindi le note presentano tutta la versione nuova:

```
<it-IT>
Cambusa Critica rinasce! Versione tutta nuova:
• crei un menù sano e di stagione in pochi secondi, anche se non hai il forno o il frigo, e lo modifichi piatto per piatto
• valutazione del menù con i consigli per migliorarlo e «Mostra nel menù»
• lista della spesa per tutto il campo o giorno per giorno
• oltre 200 ricette con le dosi per il tuo gruppo, anche per la route
• condividi, stampi o salvi in PDF menù e spesa
I menù salvati con la versione precedente vengono recuperati in automatico.
</it-IT>
```

## Impostazioni dello Store

- **Categoria**: Cibo e bevande. In alternativa: Istruzione.
- **Tag**: ricette, pianificazione pasti, alimentazione.
- **E-mail di contatto**: cambusecritiche.ricette@gmail.com
- **Sito web**: https://cambusa-critica.github.io/cambusa-critica/
- **Informativa sulla privacy**: https://cambusa-critica.github.io/cambusa-critica/privacy.html

## Contenuti dell'app (Policy → Contenuti dell'app)

- **Informativa sulla privacy**: l'URL sopra.
- **Accesso all'app**: tutte le funzionalità sono disponibili senza limitazioni di accesso.
- **Annunci**: l'app non contiene annunci.
- **Classificazione dei contenuti**: categoria "Tutti gli altri tipi di app" (non è un gioco, non è un social).
  Rispondi No a tutte le domande su violenza, sesso, linguaggio, droghe, gioco d'azzardo e interazione tra
  utenti. Non ci sono contenuti generati dagli utenti né condivisione della posizione. Le bevande alcoliche
  non compaiono. Ci si aspetta una classificazione "3+" / "PEGI 3".
- **Pubblico di destinazione**: 18 anni e oltre. L'app è pensata per capi e cambusieri. Alla domanda se
  l'app possa attrarre involontariamente i bambini: No. Non ci sono personaggi, giochi o grafica per bambini.
- **Sicurezza dei dati**:
  - L'app raccoglie o condivide dati utente? **No**.
  - Il modulo chiede anche se i dati sono criptati in transito e se si possono cancellare. Con "nessun dato
    raccolto" queste domande non compaiono.
- **App per la salute**: se compare la dichiarazione, l'app dà informazioni su alimentazione e nutrizione,
  senza funzioni mediche e senza raccolta di dati sanitari.
- **App di notizie, governative, finanziarie**: No.
- **ID pubblicità**: l'app non usa l'ID pubblicità.

## Video promozionale

`video/cambusa-critica-promo.mp4` (1920×1080, circa 69 s, senza audio). Google Play vuole un link a YouTube: video
pubblico o "non in elenco", senza pubblicità né monetizzazione; il link va in Scheda dello Store → Video.
Per rifarlo dopo una modifica all'app (dalla cartella `app`, dopo `npm run build`):

    node ../tools/video-riprese.mjs dist ../store/video/riprese
    python3 ../tools/video-monta.py ../store/video/riprese ../store/video/cambusa-critica-promo.mp4

Le didascalie sono in `tools/video-monta.py` (CAPTIONS), il percorso nell'app in `tools/video-riprese.mjs`.
