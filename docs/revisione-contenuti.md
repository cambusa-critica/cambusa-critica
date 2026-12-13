# Revisione dei contenuti

Elenco di tutto ciò che va deciso o corretto nei contenuti di Cambusa Critica, emerso dall'analisi
automatica dei dati della versione 3.1 (dicembre 2026).

Per ogni punto c'è una **proposta**: basta rispondere "ok", "no" o con una correzione.
Le voci spuntate sono già state applicate.

---

## 1. Decisioni di impostazione

### 1.1 Soglie della valutazione (il voto su 100)

Il voto conta quante volte compare ogni gruppo di alimenti **a settimana**. Le soglie della 3.1 sono in
parte più permissive delle *Linee guida per una sana alimentazione* (CREA, 2018); in un caso (uova) vanno
nella direzione opposta.

| Criterio | Punti | Soglia 3.1 per il massimo | Linee guida CREA 2018 ⚠️ | Proposta |
|---|---|---|---|---|
| Frutta | 10 | > 12 / sett. | 2-3 porzioni al giorno | ≥ 14 (2 al giorno) |
| Verdura | 10 | > 11,5 / sett. | almeno 2 porzioni al giorno | ≥ 14 (2 al giorno) |
| Legumi | 10 | > 2 / sett. | 2-4 / sett. | invariata |
| Pesce | 5 | > 0,5 / sett. | 2-3 / sett. | ≥ 2 per il massimo, ≥ 1 metà punti |
| Cereali integrali | 10 | > 6 / sett. | preferire gli integrali | invariata |
| Carne rossa | 10 | < 2,1 / sett. | 1 / sett. | ≤ 1 il massimo, ≤ 2 metà punti |
| Carne bianca | 5 | < 5 / sett. | 1-3 / sett. | ≤ 3 |
| Dolci | 10 | < 2,5 / sett. | occasionali | invariata |
| Uova | 10 | **< 2** / sett. | 2-4 / sett. | massimo tra 2 e 4, meno punti sopra le 4 |
| Formaggio | 5 | < 7 / sett. | 2-3 / sett. | ≤ 3 il massimo |
| Affettati | 10 | < 3 / sett. | al massimo 1 / sett. | ≤ 1 il massimo, ≤ 2 metà punti |
| Patate | 5 | < 4 / sett. | non sono una verdura | invariata |

⚠️ Le frequenze CREA sono riportate a memoria: vanno **verificate sul testo ufficiale** prima di applicarle.
Con le nuove soglie i menù modello prenderebbero voti un po' più bassi (soprattutto per il pesce).

- [x] **Deciso (14/12/2026)**: applicata la proposta. Dove serviva un gradino intermedio: pesce ≥ 1 → 3 punti, formaggio ≤ 5 → 3 punti, uova ≤ 5 → 5 punti.
  Voti dei menù modello con le nuove soglie: 70-95. Il generatore ora sceglie il migliore tra 30 menù candidati (voti tipici 85-95).
- [ ] Da fare: verificare le frequenze sul testo ufficiale CREA 2018.

### 1.2 Stagionalità nel voto
Oggi frutta e verdura fuori stagione generano solo un avviso, senza togliere punti.
- [ ] **Proposta**: togliere 1 punto per ogni piatto fuori stagione, fino a un massimo di 10.

### 1.3 Porzioni per età e sesso
Le dosi delle ricette sono pensate per una bambina di 10 anni (L/C). Per le altre branche si moltiplica per
1,19 (E/G), 1,22 (R/S) e 1,15 (Co.Ca.); per i maschi ×1,1 (L/C) o ×1,2 (altre branche); +10% per campo
e route. I coefficienti sono del 2014.
- [ ] **Proposta**: verificarli con i fabbisogni energetici dei **LARN 2024** (V revisione). In alternativa
  si potrebbe chiedere il numero di partecipanti per fascia d'età, togliendo la distinzione maschi/femmine.

---

## 2. Ricette da correggere

| Ricetta | Problema | Proposta |
|---|---|---|
| Pasta al pesto, fagiolini e patate | basilico 30 g a persona (di solito 5-8 g); fagiolini e patate solo 20 g | basilico 6 g, fagiolini 50 g, patate 50 g |
| Yogurt e muesli (colazione) | ~760 kcal: 100 g di fiocchi d'avena più 30 g di frutta secca e 15 g di cioccolato | fiocchi 40 g, frutta secca 15 g in tutto, cioccolato 5 g (~400 kcal) |
| Minestra di legumi (piatto unico) | ~125 kcal, solo 60 g di legumi e nessun cereale: non basta come piatto unico | legumi 60+60 g e aggiungere 40 g di pasta corta o riso, oppure spostarla tra i primi |
| Torta di formaggio | uova 0,1 a persona: probabile errore | 0,5 uova a persona? |
| Purè di patate | è tra i **secondi** ma non contiene un alimento proteico | spostarlo tra i contorni |
| Pane bianco, Pane integrale | nessuna descrizione | aggiungere una riga ("pane fresco del fornaio, 50 g a testa") |
| Cous cous con verdure | zucca 20 g (in altre ricette 165 g) | da verificare |

- [x] **Applicate** (14/12/2026) tutte le proposte tranne il cous cous, ancora da verificare. Il purè ora è tra i contorni; la minestra di legumi ha 60+60 g di legumi e 40 g di pasta.
- [ ] Ci sono altre ricette che vuoi togliere, aggiungere o correggere?

---

## 3. Ingredienti doppi da unificare

Nella lista della spesa compaiono su righe separate:

| Da unificare | In |
|---|---|
| Pomodori · Pomodori freschi | Pomodori |
| Cipolla · Cipolla bianca | Cipolla bianca |
| Cavolfiore · Cavolfiore bianco | Cavolfiore |
| Verza · Verza bianca | Verza |
| Latte · Latte intero | Latte (intero o parzialmente scremato?) |
| Fave · Fave fresche | Fave fresche |
| Pane · Pane bianco | Pane bianco |
| Ceci (cous cous) | Ceci in scatola |

- [x] **Unificati** (14/12/2026): 54 sostituzioni nelle ricette.

---

## 4. Valori nutrizionali

- [x] **Riallineati alle tabelle CREA** (14/12/2026): 146 ingredienti hanno ora le kcal delle
  [Tabelle di composizione degli alimenti CREA](https://www.alimentinutrizione.it/tabelle-nutrizionali),
  con il codice dell'alimento nel campo `fonte` di `data/ingredients.json`. Le differenze più grandi
  rispetto ai valori del 2014 riguardano carni (vitellone 266 → 110-132, tacchino 212 → 107), affettato
  (300 → 138, prosciutto cotto), lievito di birra (325 → 70), pan grattato (238 → 357) e alcune verdure.
- [x] **Peso medio dei pezzi** (campo `peso_unita`, parte edibile): uovo 50 g, mela e pera 150 g, arancia
  150 g, spicchio d'aglio 4 g, panino 60 g, ecc. Ora uova e frutta entrano nel calcolo delle kcal.
- [x] "Lievito" separato in *Lievito di birra* (grammi) e *Lievito per dolci* (bustine).
- [ ] **Da controllare**: alcuni abbinamenti sono una scelta. Per esempio "Affettato" → prosciutto cotto,
  "Vitellone in pezzo unico" → taglio da spezzatino, "Vitellone magro tritato" → girello, "Latte" →
  parzialmente scremato, "Succo di frutta 100%" → succo di frutta generico.
- [ ] **Senza fonte CREA** (32, per lo più spezie, prodotti pronti e semi): aceto, alloro, capperi, casera,
  farina tipo 2, fresella, pizzoccheri, ricotta salata, semi vari, taralli… L'elenco completo lo stampa
  `python3 tools/check_data.py`. Contano poco sul totale, ma si possono completare con i valori delle
  etichette.

---

## 5. Testi, sezioni e funzioni della 3.1

| Contenuto | Stato | Proposta |
|---|---|---|
| Concorso Cambusa Critica App (2016) | concluso | ✅ **tolto** (i menù vincitori restano tra i modelli) |
| Calcolatore BMI | delicato sui minori | ✅ **tolto** |
| Listino prodotti IRIS Bio (prezzi 2016) | prezzi superati | ✅ **prezzi tolti** da `data/listino.json` |
| Le 10 raccomandazioni WCRF | testo del 2007 | ✅ **aggiornate** al *Third Expert Report* 2018 (Strumenti → Mangiare sano) |
| Codice europeo contro il cancro | 4ª edizione (12 regole) | ✅ **aggiornato** alla 5ª edizione (ottobre 2025): riportati i punti su alimentazione, peso, attività fisica e alcol, dal testo ufficiale italiano |
| Cibo sano e scoutismo, Spesa critica, Junk food | testi validi | ✅ **portati** in Strumenti, riscritti in forma più breve; aggiunti "Leggere l'etichetta" e "Passi verso una cambusa critica". Tolte le statistiche sui bambini italiani, ormai datate. **Da rileggere** |
| Frutta e verdura di stagione | immagini | ✅ **portate**: mesi trascritti in `data/stagionalita.json`, calendario interattivo per mese in Strumenti |
| Manuale | riferito alla vecchia app | riscrivere per la nuova |
| Link a issuu e Facebook | da verificare | ✅ **tolti**; da aggiungere eventuali canali attuali |
| "Autore: Cambusa Critica App" nei modelli | — | va bene così? |

---

## 6. Nuove funzioni proposte

Tutte approvate il 14/12/2026: da sviluppare.

- [ ] **Vegetariani e celiaci**: la 3.1 l'aveva previsto, ma non l'ha mai completato. Le ricette già
  vegetariane sono molte (30 primi su 31, 19 secondi su 33, 21 piatti unici su 28). Proposta: indicare
  quante persone sono vegetariane o celiache, e la lista della spesa aggiunge le porzioni alternative
  (per esempio pasta senza glutine).
- [ ] **Allergeni** (glutine, latte, uova, frutta a guscio…) sulla scheda di ogni ricetta, ricavati dagli
  ingredienti.
- [ ] **Costo stimato** del campo, con prezzi indicativi aggiornabili.
- [ ] **Proponi una ricetta**: modulo che prepara una mail a cambusecritiche.ricette@gmail.com, come
  "Contribuisci" nella 3.1.

---

## 7. Già corretto

- [x] 11 ingredienti usati nelle ricette ma mancanti dalla tabella delle calorie
- [x] Refusi nei nomi dei menù modello ("Risottto", pesto)
- [x] Unità "bustine" e "bustina" uniformate
- [x] Flag VERDURE e VERDURA uniformati (prima la verdura non veniva contata in una ricetta)
- [x] Reparti della spesa per i 45 ingredienti che finivano in "Altro"; acqua esclusa dalla spesa
- [x] "Pane grattugiato" unificato con "Pan grattato"
