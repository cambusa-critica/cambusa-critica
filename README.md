# Cambusa Critica

App gratuita che aiuta i capi scout a comporre **menù sani, equilibrati ed etici**
per campi e uscite: crea il menù, lo valuta, calcola le dosi e la lista della spesa.

> 🚧 Nuova versione in sviluppo (web app + Android). La vecchia app Qt (2014–2019) è in `legacy/`.

## Struttura

| Cartella | Contenuto |
|---|---|
| `data/` | Ricette, ingredienti, listino e menù modello in JSON (generati da `tools/extract_qml_data.py`) |
| `legacy/qt-app/` | Sorgenti della vecchia app Qt 5 (solo riferimento) |
| `tools/` | Script di supporto |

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
