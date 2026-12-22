# Cambusa Critica

App gratuita che aiuta i capi scout a comporre **menù sani, equilibrati ed etici**
per campi e uscite: crea il menù, lo valuta, calcola le dosi e la lista della spesa.

Questo è il **codice sorgente ufficiale dell'app Cambusa Critica**, libero e open source (licenza GPL-3.0).

- **App Android:** https://play.google.com/store/apps/details?id=org.qtproject.example.CambusaCritica
- **Web app** (computer, iPhone e iPad): https://cambusa-critica.github.io/cambusa-critica/

Gratuita, senza pubblicità e senza registrazione; funziona anche senza rete. La vecchia app Qt (2014–2019) è in `legacy/`.

## Struttura

| Cartella | Contenuto |
|---|---|
| `app/` | Web app (Vite + React + TypeScript, PWA offline) |
| `data/` | Ricette, ingredienti, listino e menù modello in JSON (generati da `tools/extract_qml_data.py`) |
| `materiale/` | Il manuale di Cambusa Critica pubblicato con ATS Milano (2016), in PDF |
| `legacy/qt-app/` | Sorgenti della vecchia app Qt 5 (solo riferimento) |
| `tools/` | Script di supporto |

## Sviluppo in locale

Serve [Node.js](https://nodejs.org) 24 (per la sola web app basta il 22). Per l'app Android vedi
[`docs/stato-progetto.md`](docs/stato-progetto.md), che riassume anche decisioni e cose da fare.

```
cd app
npm install
npm run dev      # apre l'app su http://localhost:5173 (anche dal telefono sulla stessa rete)
npm test         # test automatici
npm run build    # versione di produzione in app/dist
node ../tools/smoke.mjs dist   # prova tutte le pagine in Chrome headless
```

Ogni push su `main` esegue test e controllo dati e pubblica il sito su GitHub Pages.

## Dati

I file in `data/` sono la **fonte di riferimento** dei contenuti: si modificano direttamente.
Dopo ogni modifica lancia il controllo di coerenza:

```
python3 tools/check_data.py
```

`tools/extract_qml_data.py` è servito una volta sola per estrarre i dati dalla vecchia app:
rilanciarlo **sovrascrive** le correzioni fatte in `data/`.

## Licenze

- **Codice**: [GPL-3.0](LICENSE)
- **Contenuti** (ricette, testi, dati nutrizionali, immagini): [CC BY-NC-SA 4.0](LICENSE-CONTENT.md)

© Cambusa Critica contributors
