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

| Criterio | Punti | Soglia 3.1 per il massimo | Linee guida CREA 2018 (adulti) | Proposta |
|---|---|---|---|---|
| Frutta | 10 | > 12 / sett. | 2-3 porzioni al giorno | ≥ 14 (2 al giorno) |
| Verdura | 10 | > 11,5 / sett. | 2½-3 porzioni al giorno | ≥ 14 (2 al giorno) |
| Legumi | 10 | > 2 / sett. | 2-4 / sett. | invariata |
| Pesce | 5 | > 0,5 / sett. | 2-3 / sett. | ≥ 2 per il massimo, ≥ 1 metà punti |
| Cereali integrali | 10 | > 6 giorni / sett. | almeno metà delle porzioni, ogni giorno | dal 22/12/2026 solo integrali veri, pane compreso |
| Carne rossa | 10 | < 2,1 / sett. | 1 / sett. | ≤ 1 il massimo, ≤ 2 metà punti |
| Carne bianca | 5 | < 5 / sett. | 1-3 / sett. | ≤ 3 |
| Dolci | 10 | < 2,5 / sett. | occasionali | invariata |
| Uova | 10 | **< 2** / sett. | 2-4 / sett. | massimo tra 2 e 4, meno punti sopra le 4 |
| Formaggio | 5 | < 7 / sett. | 3 / sett. | ≤ 3 il massimo |
| Affettati | 10 | < 3 / sett. | consumo occasionale | ≤ 1 il massimo, ≤ 2 metà punti |
| Patate | 5 | < 4 / sett. | 1-2 / sett.; non sono una verdura | invariata |

Le frequenze CREA della tabella sono state **verificate sul testo ufficiale il 20/12/2026** (vedi §1.1.1);
all'inizio erano riportate a memoria.
Con le nuove soglie i menù modello prenderebbero voti un po' più bassi (soprattutto per il pesce).

- [x] **Deciso (14/12/2026)**: applicata la proposta. Dove serviva un gradino intermedio: pesce ≥ 1 → 3 punti, formaggio ≤ 5 → 3 punti, uova ≤ 5 → 5 punti.
- [x] **Deciso (19/12/2026)**: per i criteri "al massimo" (carne rossa, carne bianca, dolci, uova, formaggio,
  affettati, patate) si conta sui giorni veri e, nei campi di una settimana o meno, il totale si confronta
  direttamente con il limite settimanale. Prima si contava su (giorni − 1) anche qui: 1 carne rossa in 4 giorni
  prendeva 0/10, 2 in 7 giorni 0/10. Ora 1 in 4 o 7 giorni prende 10/10, 2 in 7 giorni 5/10. I criteri "almeno"
  (frutta, verdura, legumi, pesce, cereali integrali) restano su (giorni − 1), come nella 3.1.
  Voti dei menù modello con le nuove soglie: 70-95. Il generatore ora sceglie il migliore tra 30 menù candidati (voti tipici 85-95).
- [x] Verificate le frequenze sul testo ufficiale CREA 2018 (20/12/2026): vedi §1.1.1.
- [x] **Tolleranza per gli affettati** (decisa il 15/12/2026): al campo i panini con affettato per le gite
  sono normali; conta ridurre al minimo i *giorni*. Ora per gli affettati si contano i **giorni** in cui
  compaiono (anche nei pranzi al sacco), riportati a una settimana: ≤ 1 → 10 punti, ≤ 2 → 7, ≤ 3 → 3, oltre → 0.
  Il pranzo al sacco **portato da casa** il primo giorno non conta: non lo sceglie la cambusa.
  Voti dei menù modello: 76-95 (prima 70-95); menù generati 85-100.


#### 1.1.1 Verifica sul testo ufficiale (20/12/2026)

Fonte: *Linee guida per una sana alimentazione*, CREA, revisione 2018 (PDF del CREA, versione di
novembre 2019), tabella 9.1 (adulti, pp. 130-133), tabella 9.2 (bambini e ragazzi, pp. 134-138),
tabella 9.3 (alimenti voluttuari, pp. 139-140), capitolo sui legumi (p. 60) e indicazioni per bambini e
ragazzi (cap. 10). Messe a confronto con il manuale ATS 2016 (scheda «Quanti punti ha il tuo menù?», su
14 pasti a settimana, che è l'origine del voto della 3.1) e con le soglie attuali dell'app.

| Gruppo | App oggi (massimo dei punti) | CREA adulti (tab. 9.1, 1500-2500 kcal) | CREA 7-17 anni (tab. 9.2) | Manuale ATS 2016 |
|---|---|---|---|---|
| Frutta | ≥ 14 / sett. | 2-3 al giorno | 2-3 al giorno | ≥ 13 su 14 pasti |
| Verdura | ≥ 14 / sett. | 2½-3 al giorno | 2 al giorno | ≥ 13 su 14 pasti |
| Legumi | > 2 / sett. | 3 / sett.; nel testo «2-4, nulla vieta di più» | 3 / sett. («almeno 2-4») | ≥ 3 |
| Pesce | ≥ 2 / sett. | 2-3 / sett. (+ 0-1 conservato) | **3 / sett.** | ≥ 2 |
| Carne rossa | ≤ 1 / sett. | 1 / sett. | carne in tutto 3 / sett. | ≤ 2 |
| Carne bianca | ≤ 3 / sett. | 1-3 / sett. | (compresa nelle 3) | 1-3 (0 punti se mai) |
| Uova | ≤ 4 / sett. | 2-4 / sett. | **2 / sett.** | ≤ 1 |
| Formaggio | ≤ 3 / sett. | 3 / sett. | 3 / sett. | ≤ 2 |
| Affettati | ≤ 1 giorno / sett. | «consumo occasionale» | «consumo occasionale» | 0 |
| Patate | < 4 / sett. | 1-2 / sett. | **1 (7-10 anni), 2 (11-17)** | ≤ 2 |
| Cereali integrali | > 6 / sett. | nessun numero: alternare integrali e non | nessun numero | pane integrale ≥ 4 giorni |
| Dolci | < 2,5 / sett. | occasionali | 3 (7-10), 4 (11-14), 5 (15-17) / sett. | non contati (c'è il junk food) |

Esito: le soglie attuali sono coerenti con il CREA per frutta, verdura, legumi, carne rossa e bianca,
formaggio e affettati. Le differenze:

- [x] **Patate** (deciso il 20/12/2026): l'app dava il massimo fino a 3 a settimana; CREA e manuale dicono
  al massimo 2. Ora: ≤ 2 → 5 punti, oltre → 0.
- [x] **Uova** (deciso il 20/12/2026): l'app dava il massimo fino a 4; per i ragazzi il CREA indica 2 (adulti
  2-4, manuale ≤ 1). Ora: ≤ 3 → 10 punti, ≤ 4 → 5, oltre → 0 (le uova restano una proteina economica e
  pratica al campo).
- [x] **Pesce** (deciso il 20/12/2026): per i ragazzi il CREA indica 3 a settimana. La soglia resta 2 (al campo
  il pesce fresco è difficile); la pagina «Mangiare sano» e la spiegazione del voto dicono che l'ideale è 3.
- [x] **Generatore** (20/12/2026): con le soglie nuove i menù generati scendevano (mediana 96 → 93), soprattutto
  per le patate. Ora il generatore, se può, sceglie piatti che non fanno superare i limiti di carne, dolci,
  uova, formaggio e patate: voti dei menù generati 98-100 (mediana 100). Menù modello: invariati tranne
  Segrate, 87 → 82 (3 piatti con patate in 7 giorni).
- Dolci: l'app è più severa del CREA per i ragazzi; si può lasciare così.
- Cereali integrali: la soglia viene dal manuale, il CREA non dà un numero; si può lasciare così.

### 1.2 Stagionalità nel voto
Prima frutta e verdura fuori stagione generavano solo un avviso, senza togliere punti.
- [x] **Deciso (15/12/2026)**, con criteri larghi: la penalità vale **solo se si conoscono le date** del campo
  (menù creati con "Crea un menù", che le chiede; i menù modello non hanno date e non vengono penalizzati).
  Un piatto è fuori stagione solo se non lo è **nemmeno nel mese prima o in quello dopo**; −1 punto per
  piatto, al massimo −5. Gli avvisi restano quelli precisi, senza tolleranza.

### 1.2.1 Revisione dei mesi di stagione (15/12/2026)
Segnalazione: "Tè con torta" non risultava di stagione a giugno e luglio (era così anche nella 3.1, per la
mela). Ho confrontato i mesi di ogni ricetta con il calendario di frutta e verdura dei suoi ingredienti:
59 ricette su 188 non coincidevano.

**Calendario** (`data/stagionalita.json`, si vede anche in Strumenti → Stagione), corretto dove era
chiaramente sbagliato:

| Voce | Prima | Ora | Perché |
|---|---|---|---|
| Fave | apr-ott | apr-giu | le fave fresche finiscono a giugno |
| Peperoni, Melanzane | mag-ago | giu-set | coerente con le ricette della 3.1 (caponata, ratatouille… erano giu-set) |
| Mele | gen-mar, set-dic | gen-mag, ago-dic | raccolta da agosto, si conservano fino a primavera |
| Pere | gen-feb, ago-dic | gen-mar, lug-dic | varietà estive a luglio, conservazione fino a marzo |
| Mirtilli | giu-ago | giu-set | |
| Spinaci | gen-mar, nov-dic | gen-apr, ott-dic | |
| Fagioli freschi | apr-set | giu-set | |

**Ricette**: ora i mesi di una ricetta non possono comprendere mesi in cui un suo ingrediente fresco è
fuori stagione. Lo controlla `tools/check_data.py` (anche in GitHub Actions) grazie al nuovo campo
`calendario` degli ingredienti freschi. Gli aromi (sedano, cipolla, aglio, limone) non limitano la
ricetta. Fanno eccezione le ricette con una **nota di stagione** (campo `nota_stagione`, mostrata sotto i
mesi nella scheda della ricetta), che spiega come cucinarle fuori stagione:
Tè con torta (tutto l'anno: la mela si sostituisce con altra frutta di stagione), Pranzo al sacco e
Trapper (anche vegetariani), Pinzimonio, Cous cous con verdure, Hamburger vegetariano (fave surgelate),
Filetti di pesce impanato (limone al posto dell'arancia), Fave in umido (surgelate fuori stagione).

Correzioni principali: Spinaci saltati (erano giu-ago, cioè proprio fuori stagione → ott-apr); Lattuga e
pomodori, Fresella condita, Pizza alle verdure, Fagiolini alla menta, Risotto verde, Spremute (erano tutto
l'anno); piatti con peperoni e melanzane che avevano "aprile" (Pasta alla norma, Pasta in crema,
Peperonata…) → giu-set; Mela → gen-mag, ago-dic; Yogurt e frutti di bosco → giu-set; Polpettine di fave →
mag-giu; Riso gratinato (piselli freschi) → apr-giu; Minestra d'orzo e Pasta al ragù (mancava dicembre)
→ tutto l'anno. Le ricette con mesi *più stretti* del calendario (es. Cioccolata calda solo d'inverno,
Risotto ai funghi in autunno) restano come nella 3.1.

**Effetto sui menù modello estivi** (con le date di giugno): Campo Estivo E/G 84 (−4: Spremuta con pane
e marmellata, Spremuta e tarallini, Spinaci saltati), Campo Estivo L/C 93, Cologno 77. Senza date il voto
non cambia.
- [ ] **Da decidere**: sostituire nei modelli estivi le spremute e gli spinaci con piatti di stagione,
  oppure lasciarli (il voto ne tiene conto).

### 1.3 Porzioni per età e sesso
Le dosi delle ricette sono pensate per una bambina di 10 anni (L/C). Per le altre branche si moltiplica per
1,19 (E/G), 1,22 (R/S) e 1,15 (Co.Ca.); per i maschi ×1,1 (L/C) o ×1,2 (altre branche); +10% per campo
e route. I coefficienti sono del 2014.

**Verifica con i LARN 2024** (SINU, V revisione, *Tabelle riassuntive*, fabbisogno energetico medio per
età e sesso). Confronto a parità di attività fisica (PAL 1,6), rispetto alla bambina di 10 anni (1850 kcal/die).
Età considerate: L/C 8-11, E/G 12-15, R/S 16-20, Co.Ca. 30-59; adulti di statura 1,75 m (M) e 1,62 m (F).

| Branca | Femmine LARN (oggi) | Maschi LARN (oggi) | Media M/F LARN (oggi) |
|---|---|---|---|
| L/C | 0,98 (1,00) | 1,05 (1,10) | 1,02 (1,05) |
| E/G | 1,18 (1,19) | 1,35 (1,43) | 1,27 (1,31) |
| R/S | 1,21 (1,22) | 1,53 (1,46) | 1,37 (1,34) |
| Co.Ca. | 1,15 (1,15) | 1,44 (1,38) | 1,29 (1,26) |

I coefficienti del 2014 reggono: per le femmine coincidono, per i maschi lo scarto è del 5% al massimo
(un po' troppo per gli esploratori, un po' poco per rover e capi).

Attività: per i LARN passare da PAL 1,6 a 1,8 (campo) vale +12,5%, a 2,0 (route, cammino tutto il giorno
con lo zaino) +25%. Oggi campo e route valgono entrambi +10%.

- [x] **Applicata (15/12/2026)**: tolta la distinzione maschi/femmine (un solo campo "Partecipanti") con un
  coefficiente per branca pari alla media arrotondata per eccesso: **L/C 1,05 · E/G 1,3 · R/S 1,4 ·
  Co.Ca. 1,3**; attività: sedentaria ×1, **campo ×1,1** (invariato), **route ×1,2** (prima 1,1).
  Per un gruppo misto le dosi cambiano di pochi punti percentuali; un gruppo di sole ragazze avrà porzioni
  un po' più abbondanti (5-15%), uno di soli ragazzi E/G un po' più scarse (−9%).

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
| Cous cous con verdure | zucca 20 g (in altre ricette 165 g) | zucca 50 g |

- [x] **Applicate** (14/12/2026) e confermate (15/12/2026). Il purè ora è tra i contorni.
- [x] **Minestra di legumi** (15/12/2026): il piatto unico si chiama ora *Minestra di pasta e legumi* (60+60 g
  di legumi e 40 g di pasta corta, simile a una pasta e fagioli). Aggiunta tra i **primi** la *Minestra di legumi*
  senza pasta (50+50 g di legumi). Torta di formaggio: le uova vanno arrotondate quando si è in pochi (l'app lo fa già).
- [x] **Cous cous** (15/12/2026): zucca 50 g.
- [ ] Ci sono altre ricette che vuoi togliere, aggiungere o correggere?

### 2.1 Ricette proposte dagli utenti (da provare prima di inserirle)

Arrivate tra il 2019 e oggi. Tutte erano indicate "di stagione tutto l'anno": i mesi qui sotto sono quelli
proposti in base agli ingredienti. Scartate: *Pasta con pesce spada* (pesce spada sconsigliato ai bambini
per il mercurio, costoso) e *Avocado e salmone* (prodotti importati e affumicati, poco in linea con la spesa
critica).

| Ricetta | Categoria | Correzioni da fare | Mesi |
|---|---|---|---|
| Minestra con broccoli | primo | aggiungere l'olio (citato nel procedimento); aglio in spicchi; dosi originali per 2-3 persone (300 g broccolo romano, 120 g spaghetti spezzati, 100 g passata); completare la frase finale "ultimare la [cottura]" | ott-mar |
| Bocconcini di pollo con burgul | piatto unico | togliere il vino bianco (al suo posto brodo vegetale); burgul da 40 a ~70 g a persona; olive taggiasche e pomodorini in grammi; capperi 1 cucchiaino; contiene glutine | mag-set (pomodorini) |
| Crocchette di patate e cavolfiore | contorno (o secondo con più uova e parmigiano) | serve il forno; dosi per ~4 persone (500 g patate, 350 g cavolfiore, 2 uova, 30 g cipolla, 10 ml olio); valutare pan grattato per la panatura | set-mar |
| Pennette al pesto di zucchine | primo | **manca la pasta** tra gli ingredienti (~80 g a persona); "Philadelphia" → formaggio fresco spalmabile; dosi per ~4 persone | mag-ott |

Dosi **a persona per la dose di base** dell'app (bambina di 10 anni, L/C; l'app le moltiplica per 1,3 per E/G e
adulti, 1,4 per R/S), ricalibrate sulle ricette simili già presenti. Le dosi originali sono tra parentesi.

**Minestra con broccoli** (primo, 20 min, ott–mar; originale per 2–3 persone)
broccolo romano 80 g (300 g) · spaghetti spezzati 50 g (120 g) · passata di pomodoro 30 g (100 g) · aglio 0,2
spicchio (1) · olio EVO 5 ml (mancava) · acqua 400 ml (1,5 l) · parmigiano 5 g (q.b.) · sale 0,3 g · pepe q.b.
Pulire il broccolo: staccare le cimette dal tronco centrale e lavarle. Soffriggere l'aglio schiacciato nell'olio,
aggiungere la passata, salare e pepare. Aggiungere le cimette e l'acqua; quando il broccolo è morbido schiacciarlo
grossolanamente con una forchetta. Aggiungere gli spaghetti spezzati e ultimare la cottura. Servire con il
parmigiano, se piace.

**Bocconcini di pollo con burgul** (piatto unico, 30 min, mag–set; originale per 4 persone)
pollo a bocconcini 80 g (500 g) · burgul 70 g (160 g) · pomodorini 50 g (16) · olive taggiasche 8 g (16) ·
capperi 1 g (1 cucchiaino) · farina 8 g (q.b.) · aglio 0,2 spicchio (1) · olio EVO 6 ml (q.b.) · brodo vegetale
q.b. (al posto del vino bianco) · erbe aromatiche q.b. · acqua per il burgul 140 ml · sale 0,5 g
Cuocere il burgul nell'acqua salata secondo le indicazioni della confezione. Scaldare metà dell'olio in una
padella larga, infarinare il pollo e rosolarlo da tutti i lati a fuoco medio-alto. Salare, aggiungere l'aglio
tritato, bagnare con un po' di brodo e aggiungere le erbe aromatiche; cuocere 5–6 minuti e tenere da parte. Nella
stessa padella saltare i pomodorini tagliati a metà con l'olio rimasto, aggiungere capperi e olive e cuocere
10–15 minuti, bagnando con brodo se serve. Rimettere il pollo e cuocere altri 5 minuti a fuoco basso. Servire con
il burgul.

**Crocchette di patate e cavolfiore** (contorno; con più uova e parmigiano anche secondo; 80 min, set–mar; serve il
forno; originale per circa 4 persone)
patate 100 g (500 g) · cavolfiore 70 g (350 g) · uova 0,3 (2) · cipolla 8 g (30 g) · pan grattato 5 g (proposta) ·
olio EVO 3 ml (10 ml) · acqua per lessare 300 ml · sale 0,5 g
Lessare separatamente patate e cavolfiore. Schiacciarli e unire la cipolla tritata finemente, le uova e il sale.
Lavorare l'impasto e formare le crocchette; passarle nel pan grattato e disporle su una teglia con carta da forno,
spennellate con l'olio. Cuocere in forno a 220 °C per circa 20 minuti, girandole a metà cottura.

**Pennette al pesto di zucchine** (primo, 20 min, mag–ott; originale per circa 4 persone)
pennette 70 g (mancavano) · zucchine 70 g (300 g) · formaggio fresco spalmabile 20 g (100 g di "Philadelphia") ·
parmigiano 5 g (50 g) · olio EVO 5 ml (q.b.) · aglio 0,1 spicchio, facoltativo · acqua 700 ml · sale 0,4 g · pepe q.b.
Tagliare le zucchine a rondelle e lessarle in acqua salata; appena cotte scolarle bene. Frullarle con il formaggio
spalmabile, il parmigiano, l'olio, sale, pepe e, se piace, l'aglio. Cuocere le pennette nell'acqua salata,
scolarle e condirle con il pesto.

- [x] **Inserite (19/12/2026)**: *Minestra con broccoli* (con i gambi a pezzetti, contro lo spreco), *Bocconcini
  di pollo con bulgur* (nuovo ingrediente: bulgur), *Crocchette di patate e cavolfiore*. Ingredienti riportati a
  quelli esistenti: passata → pomodori pelati, spaghetti spezzati → pasta, olive taggiasche → olive nere
  snocciolate, erbe aromatiche → rosmarino e timo. Nessun nome di marca.
- [x] *Pennette al pesto di zucchine*: non inserita (19/12/2026), è diventata una variante scritta in *Pasta con
  zucchine* e *Pasta ricotta e zucchine* (zucchine frullate a pesto). Corretti anche Pera (+ marzo) e Mirtilli
  (+ settembre), allineati al calendario della frutta.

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
- [x] **Senza voce CREA** (rivisto il 31/12/2026): i 48 «valori tipici da etichetta» sono stati sostituiti con una voce CREA o,
  dove manca, di [FoodData Central](https://fdc.nal.usda.gov/) dell'USDA (SR Legacy), con il codice in `fonte`. «(voce più simile)» indica
  gli alimenti che le tabelle non hanno (es. taralli → grissini, fresella → pane azzimo, casera → fontina); i due impasti per pizza sono
  calcolati dagli ingredienti. Effetto sulle ricette: pizze -50 kcal a porzione, focaccia -26, ravioli -20, le altre 10 o meno.
  `tools/check_data.py` non accetta più fonti senza codice.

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

## 6. Nuove funzioni

Approvate il 14/12/2026 e realizzate:

- [x] **Vegetariani e celiaci**: nel gruppo si indica quanti sono. Per ogni piatto con carne o pesce il
  menù propone un'alternativa vegetariana (modificabile), e la spesa compra le porzioni giuste di entrambi.
  Per i celiaci la loro parte degli ingredienti con glutine diventa l'equivalente senza glutine (campo
  `senza_glutine` in `data/ingredients.json`; orzo e farro diventano riso).
  Aggiunte le varianti *Pranzo al sacco vegetariano* e *Pranzo Trapper vegetariano* (**da rivedere**).
- [x] **Allergeni** sulla scheda di ogni ricetta (14 allergeni del Reg. UE 1169/2011, ricavati dagli
  ingredienti) e filtri "Vegetariane" e "Senza: glutine, latte, uova…" nelle ricette.
  Da sapere: parmigiano e pecorino sono contati come vegetariani anche se fatti con caglio animale.
- [x] **Costo stimato** della spesa, totale e a persona al giorno (i menù modello costano 4,80-6,40 € a
  persona al giorno). I prezzi (campo `prezzo`, €/kg) sono **stime mie**, da verificare; ognuno può
  correggerli con quelli dei propri fornitori, e restano salvati sul dispositivo.
- [x] **Proponi una ricetta**: modulo che prepara la mail a cambusecritiche.ricette@gmail.com, con in fondo i
  dati già nel formato di `data/recipes.json`.

- [x] **Condividi** menù e lista della spesa (anche di un solo giorno) come testo su WhatsApp, Telegram o
  altre app, o copiandolo; della spesa si condividono solo le voci non ancora spuntate (richiesta utenti).

### 6.1 "Le mie ricette" (deciso il 26/12/2026)

Richiesta di un utente: poter inserire nel menù una ricetta personale (piatti regionali o già sperimentati,
torte e budini per le merende) e i relativi ingredienti nella spesa.

Il rischio: ricette create in locale e non controllate potrebbero rendere i menù meno sani e allontanare
l'app dalle sue finalità. Possibili paletti, se si decide di farlo:

- **solo ingredienti già presenti** in `data/ingredients.json`, scelti da un elenco e non scritti a mano: così
  la ricetta ha kcal, allergeni, prezzo e reparto della spesa;
- **gruppi alimentari ricavati dagli ingredienti** (servirebbe assegnare a ogni ingrediente il suo gruppo:
  frutta, verdura, legumi, carne rossa, dolci…), così la ricetta entra nella valutazione come le altre e un
  menù pieno di dolci prende un voto basso;
- le ricette personali **non vengono mai proposte dal generatore** automatico, sono contrassegnate nel menù
  e nella stampa;
- dosi controllate: avviso se una porzione supera di molto le kcal tipiche della sua categoria;
- un pulsante per proporla a Cambusa Critica, così le migliori diventano ricette ufficiali dopo la revisione.

- [x] **Deciso (26/12/2026)**: si fa, con tutti questi paletti, nella 4.1.0. In più:
  - quello che manca dall'elenco si può scrivere come **aggiunta alla spesa**: va solo nella lista, non conta per voto, kcal e
    costo, e la ricetta dice «allergeni non controllati» (mai «senza glutine»; vegetariana solo se chi scrive lo dichiara);
  - si possono scegliere solo gli ingredienti **completi** (allergeni, prezzo, fonte, reparto). I circa 100 residui incompleti
    della 3.1 restano in archivio ma l'app non li riconosce: senza allergeni la mozzarella di bufala risulterebbe senza latte;
  - avviso, senza blocco, se una porzione di base (L/C) supera: colazione 450 kcal, primo 600, secondo 400, contorno 200, piatto
    unico 650, merenda 350.
- [x] **Gruppi ricavati dagli ingredienti**: le etichette delle ricette ufficiali fanno fede e non si toccano; le soglie del calcolo
  si adattano a loro. Grammi per porzione di base: verdura 60 (70 in Menù CreAttivi, dove le porzioni sono da adulto), legumi 55
  (i secchi valgono 2,5 volte), pesce 30, carne 20, affettati 15, uova 45, formaggio 16, patate 50, frutta 70, integrali 20.
  Pelati, passata e concentrato non contano come verdura (sono il sugo). A merenda, 10 g di zucchero, miele, marmellata o
  cioccolato contano come dolce. Le divergenze rimaste sono elencate in `app/src/lib/personali.test.ts` (verdura: 10 ricette su 214).
- [ ] **Da decidere**: aggiunte alla spesa libere in un menù, fuori da una ricetta (per esempio detersivo, carta).

## 7. Già corretto

- [x] 11 ingredienti usati nelle ricette ma mancanti dalla tabella delle calorie
- [x] Refusi nei nomi dei menù modello ("Risottto", pesto)
- [x] Unità "bustine" e "bustina" uniformate
- [x] Flag VERDURE e VERDURA uniformati (prima la verdura non veniva contata in una ricetta)
- [x] Reparti della spesa per i 45 ingredienti che finivano in "Altro"; acqua esclusa dalla spesa
- [x] "Pane grattugiato" unificato con "Pan grattato"

## Ricette fuori dal menù automatico e forno (19/12/2026)

- [x] **Solo a mano** (restano tra le ricette e nei menu a tendina, ma il menù automatico non le propone): Lasagne
  di ragù con carni bianche, Tortino di nasello, Polenta e brasato, Arrosto di tacchino, Involtini di tacchino,
  Falafel, Hamburger vegetariano, Mozzarella in carrozza, Cotoletta di sogliola, Baccalà con ceci, Caponata,
  Gazpacho, Pane bianco e integrale fatti in casa, Focaccia rustica, Insalata di verza. Motivo: fattibilità per
  gruppi grandi (preparazioni pezzo per pezzo, cotture lunghe, ammollo, costo).
- [x] **Forno**: il segno della 3.1 voleva dire "forno o elettricità"; ora vuol dire solo **forno**. Tolto da
  Pasta in bianco (era un errore), Pasta agli aromi, Pasta al pesto di rughetta, Passato di verdure, Gazpacho e
  Falafel, con l'alternativa a mano scritta nel procedimento (passaverdura, mezzaluna, luogo fresco).
- [x] Risotti: restano tutti nel menù automatico (decisione del 19/12/2026: non sono complicati).
- [x] Fragole e nespole tornano nel menù automatico: di stagione costano poco (in aprile-maggio c'erano solo 2-3 frutti).

## Nuove ricette inserite (20/12/2026)

Rivedute dall'utente sul PDF delle proposte: Pasta al tonno e pomodoro, Polpette di tonno e patate, Insalata di riso
con tonno e verdure, Sgombro con patate al forno (solo a mano), Porridge d'avena con mela e cannella (solo a mano),
Latte/tè con pane integrale, ricotta e miele, Latte con fiocchi d'avena e frutta secca, Frittata di patate e cipolle,
Pane e pomodoro, Mela cotta, Melagrana (solo a mano), More (solo a mano). Nuovi ingredienti: Cannella, Melagrana;
completati Tonno, Sgombro (pesce, prezzo, sezione) e More (prezzo, calendario). Nuove voci nel calendario della
frutta: Melagrane (set-dic), More (lug-set). Dalle Crocchette di patate e cavolfiore è stata tolta la frase sulla
variante da secondo. Totale: 203 ricette.

## Ricette che nominano il forno senza averne il segno (20/12/2026)

- [x] Alternativa senza forno nel testo: Risotto alla zucca (zucca in padella; gratinatura facoltativa),
  Melanzane alla pizzaiola, Crocchette estive, Polpettine di fave (in padella), Falafel (tritacarne o mezzaluna).
- [x] Segnate «serve il forno»: Sformato di ceci (aggiunti tempo e temperatura: 200 °C, circa 35 minuti) e
  Lasagne di ragù con carni bianche.

## Secondi per la route (22/12/2026)

- [x] Sei secondi con prodotti in scatola, senza frigo e tutto l'anno: *Insalata di cannellini, tonno e cipolla*,
  *Insalata di ceci, olive e pomodori secchi*, *Cannellini al pomodoro e salvia*, *Ceci al curry*, *Tonno in umido con
  olive e capperi*, *Piselli e tonno in padella*. Il generatore li propone solo in route (`solo_route`).
- [x] *Lenticchie al pomodoro*: 120 g di lenticchie in scatola a testa (prima 50 g), procedimento per quelle in scatola e
  dose per quelle secche (circa 45 g).
- [x] Aglio: al massimo 1 spicchio ogni 10 persone per piatto.

## Piatti unici rapidi per la route (22/12/2026)

- [x] Cinque piatti unici con una sola pentola e solo l'acqua che il cereale assorbe: *Cous cous con ceci, uvetta e mandorle*,
  *Cous cous con tonno, olive e pomodori secchi*, *Cous cous con piselli e pecorino*, *Bulgur con lenticchie e pomodori
  secchi*, *Bulgur con cannellini, olive e semi di girasole* (`solo_route`).
- Criteri: cereale 80 g (manuale ATS: 80-90 g L/C), legumi 90-100 g (CREA 7-10 anni: 90 g), tonno 40 g (CREA: porzione di
  pesce conservato 50 g, qui già aumentata dai coefficienti della route), poco o niente sale aggiunto. La verdura non
  c'è: il testo di ogni ricetta dice di aggiungere una verdura e un frutto, e il generatore a cena mette il contorno.

## Cereali integrali (22/12/2026)

Fino alla 4.0.1 il gruppo «Cereali integrali» comprendeva ogni cereale (pasta, riso, polenta, pizza…) e non il pane: quei 10
punti li prendevano quasi tutti i menù.

- CREA 2018 (p. 54): «quotidianamente almeno metà delle porzioni di cereali consumati sia del tipo integrale»; per i bambini
  si alternano integrali e non. Farro, avena e orzo in chicchi contribuiscono alla quota.
- Manuale ATS 2016: pane integrale almeno 4 giorni a settimana.
- [x] Regola scelta: qualcosa di integrale ogni giorno (pane, pasta, avena, farro, orzo, bulgur).
- [x] Pasta integrale a scelta, senza duplicare le ricette. Con il pane integrale a cena e la pasta sempre integrale le
  porzioni integrali sono circa la metà.

## Correzioni da Menù CreAttivi (26/12/2026)

- [x] «Brodo vegetale» q.b. aggiunto a *Risotto alla zucca*, *Risotto ai cuori di carciofo* e *Risotto crescenza e carote*:
  il procedimento lo usava ma mancava dagli ingredienti (e quindi dalla spesa, dagli allergeni e dagli avvisi). In
  quest'ultimo anche 20 g di cipolla bianca. Un test controlla che ogni ricetta che usa il brodo lo abbia tra gli ingredienti.
- [x] *Hamburger vegetariano*: refusi nel procedimento.
- [x] «Controlla l'etichetta» esteso agli alimenti **a rischio** secondo l'[ABC della dieta del
  celiaco](https://www.celiachia.it/dieta-senza-glutine/labc-della-dieta-del-celiaco/) (AIC, letto il 26/12/2026): farina di
  mais, di castagne e di ceci, fecola di patate e di mais, cacao amaro, lievito per dolci, vaniglia (la vanillina è a rischio, il
  baccello no), maionese, margarina, prosciutto cotto, mortadella, pancetta e gli altri insaccati. Restano senza segno quelli che
  AIC considera permessi: riso, legumi, passata e pelati, formaggi, yogurt bianco, frutta secca, marmellata, lievito di birra,
  spezie pure, prosciutto crudo e speck.

## Ingredienti nuovi e completati (26/12/2026)

- [x] 23 nuovi e 7 completati (Banana, Farina di ceci, Fontina, Gorgonzola, Mascarpone, Pancetta, Prosciutto crudo), scelti per le
  ricette personali: passata, concentrato, mais, lenticchie e borlotti secchi, farina e riso integrali, semolino, amido di mais,
  savoiardi, cocco, olio di girasole, piadine, cavolo cappuccio, cicoria, spinaci surgelati, panna da cucina e fresca, scamorza,
  speck, salame, lonza, alici. kcal dalle tabelle CREA (codice nel campo `fonte`); **prezzi stimati, da controllare**.
- [ ] Piadine: circa 310 kcal e 110 g l'una sono valori tipici, da verificare su un'etichetta.
- [x] Fonti CREA per i tre ingredienti che non l'avevano: tonno sott'olio sgocciolato 192 kcal (era 226), sgombro 170 (180), more 42 (44).
- [x] Cicoria nel calendario di stagione (ottobre-marzo).
- [x] Ogni ingrediente ha il suo gruppo alimentare (campo `gruppo`). `check_data.py` controlla che gli ingredienti completi abbiano
  tutti i dati e che nessuno di quelli pubblicati sparisca (`ingredienti-pubblicati.json`, `alias-ingredienti.json`).

## Correzioni alle ricette (31/12/2026)

- [x] Dosi: farina del Tortino di nasello 3 g (era 30), acqua di Polenta e spezzatino 400 ml (era 40), ricotta salata nella Pasta
  alla norma, tolte le carote mai usate dalla Polenta semplice. Insalata di verza e Radicchio alla mentuccia: 8 g di acciughe
  (erano 20) e niente sale.
- [x] Tempi: Indivia al forno 45 minuti, Tortino di porri e patate 80, Minestra d'orzo 75.
- [x] Piselli alla salvia, Risi e Bisi: usano piselli in scatola, quindi sono disponibili tutto l'anno.
- [x] Testi allineati agli ingredienti (Pizza alle verdure, Caponata semplice con carote, Baccalà con ceci e altri) e refusi.
- [x] `check_data.py` rifiuta più di 2 g di sale a testa, i legumi secchi senza ammollo nel testo e i refusi già trovati.
