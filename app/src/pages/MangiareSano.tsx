import { Link } from 'react-router'
import { LINEE_GUIDA_CREA_URL, MANUALE_URL } from '../lib/fonti'

const WCRF = [
  ['Mantieni un peso sano', 'Restare nella fascia di peso adatta alla propria età, per tutta la vita.'],
  ['Sii attivo', 'Muoversi ogni giorno e passare meno tempo seduti. Al campo è facile!'],
  ['Mangia cereali integrali, verdura, frutta e legumi', 'Devono essere la base di ogni pasto: almeno 5 porzioni al giorno di frutta e verdura (le patate non contano come verdura) e legumi più volte alla settimana.'],
  ['Limita i "fast food"', 'E gli altri cibi industriali ricchi di grassi, amidi raffinati o zuccheri.'],
  ['Limita la carne rossa ed evita le carni lavorate', 'Carne bovina, suina e ovina, compreso il vitello: al massimo tre porzioni alla settimana. Salumi, wurstel e carne in scatola: il meno possibile.'],
  ['Limita le bevande zuccherate', 'Da bere: soprattutto acqua.'],
  ['Limita l’alcol', 'Per la prevenzione dei tumori è meglio non berne. Per i minorenni non se ne parla.'],
  ['Non usare integratori per prevenire il cancro', 'Una dieta varia dà tutto quello che serve.'],
  ['Per le mamme: allattate al seno, se potete', ''],
  ['Dopo una diagnosi di cancro: seguite queste raccomandazioni, se potete', ''],
]

export default function MangiareSano() {
  return (
    <article className="text">
      <Link to="/strumenti" className="back">← Strumenti</Link>
      <h1>Mangiare sano</h1>

      <h2>Cibo sano e scoutismo</h2>
      <p>
        La vita scout insegna a prendersi cura di sé stessi e degli altri, a crescere in salute, in intelligenza e
        socialità. Il campo è il luogo ideale per dare ai ragazzi le abilità e il sostegno di cui hanno bisogno per
        mangiare bene ogni giorno: spiegare perché è importante mangiare sano, insegnare a riconoscere i cibi
        salutari, come comprarli e come cucinarli.
      </p>
      <p>
        È importante che i ragazzi sviluppino senso critico verso la pubblicità e imparino a distinguere le fonti
        autorevoli da quelle commerciali. Chi impara a comprare e cucinare cibi sani acquisisce competenze che lo
        aiuteranno a restare in salute per tutta la vita.
      </p>
      <p>
        Per questo è bene che la Comunità Capi condivida la scelta "critica" nei confronti del cibo e la inserisca
        nel proprio Progetto Educativo, offrendo ai ragazzi l'occasione di consumare cibi salutari: frutta, verdura,
        legumi e cereali integrali.
      </p>

      <h2>Le 10 raccomandazioni del WCRF</h2>
      <p>
        Il Fondo Mondiale per la Ricerca sul Cancro (WCRF) ha riassunto in dieci raccomandazioni i risultati più
        solidi degli studi su alimentazione, attività fisica e tumori (<em>Third Expert Report</em>, 2018).
      </p>
      <ol className="recs">
        {WCRF.map(([t, d]) => (
          <li key={t}>
            <strong>{t}.</strong> {d}
          </li>
        ))}
      </ol>
      <p>
        Anche non fumare e proteggersi dal sole sono importanti. Le raccomandazioni vanno seguite tutte insieme,
        come uno stile di vita: tanta attività fisica non compensa una dieta sbilanciata.{' '}
        <a href="https://www.wcrf.org/diet-activity-and-cancer/cancer-prevention-recommendations/">Approfondisci sul sito del WCRF</a> (in inglese).
      </p>

      <h2>Limitare o evitare?</h2>
      <p>
        Attenzione alla differenza. Un cibo molto grasso o molto dolce si può mangiare ogni tanto, ma non tutti i
        giorni. Le bibite zuccherate invece sono da evitare: danno tante calorie senza saziare. Allo stesso modo la
        carne rossa va limitata, mentre le carni lavorate (salumi, prosciutti, wurstel, carne in scatola) sono da
        evitare, perché non esiste una quantità sotto la quale si possa dire che il rischio sia nullo.
      </p>

      <h2>Il Codice europeo contro il cancro</h2>
      <p>
        La 5ª edizione del Codice europeo contro il cancro (IARC-OMS e Commissione europea, 2025) elenca 14 modi
        per ridurre il rischio di tumori. Quelli che riguardano la cambusa:
      </p>
      <ul>
        <li>Limita gli alimenti altamente calorici, gli zuccheri, i grassi e il sale.</li>
        <li>Limita le bevande ad alto contenuto di zuccheri. Bevi principalmente acqua e bevande non dolcificate.</li>
        <li>Limita gli alimenti ultra-processati.</li>
        <li>Svolgi attività fisica ogni giorno. Limita il tempo che trascorri seduto/a.</li>
        <li>
          Consuma cereali integrali, verdura, leguminose e frutta come parte importante della tua dieta quotidiana.
          Limita le carni rosse ed evita le carni processate.
        </li>
        <li>Evita le bevande alcoliche.</li>
      </ul>
      <p>
        <a href="https://cancer-code-europe.iarc.who.int/">Il Codice completo</a> (anche in italiano).
      </p>

      <h2>Come valutiamo i menù</h2>
      <p>
        Il voto su 100 dei menù conta quante volte a settimana compare ogni gruppo di alimenti e lo confronta con le{' '}
        <em>Linee guida per una sana alimentazione</em> del CREA (2018). Prendono punti la frutta e la verdura
        (almeno due porzioni al giorno ciascuna), i legumi, il pesce (almeno 2 volte a settimana; per i ragazzi
        l'ideale è 3) e i cereali integrali. Ne perdono la carne rossa oltre una volta a settimana, le uova oltre
        3, le patate oltre 2, troppi formaggi e dolci, e gli affettati: per questi
        contano i giorni in cui compaiono, perché al campo il panino per la gita ci sta, ma meglio pochi giorni.
        Se il menù ha delle date, ogni piatto fuori stagione toglie un punto (fino a 5), con un mese di
        tolleranza.
      </p>
      <h2>Le dosi</h2>
      <p>
        Le dosi delle ricette sono per un bambino di 10 anni e vengono moltiplicate per la branca, in base ai
        fabbisogni energetici dei <em>LARN</em> 2024 (SINU): L/C ×1,05, E/G ×1,3, R/S ×1,4, Co.Ca. ×1,3. Al campo
        si aggiunge il 10%, in route il 20%.
      </p>
      <h2>Per approfondire</h2>
      <ul>
        <li>
          <a href={MANUALE_URL}>Manuale di cucina equa e solidale, salutare e sostenibile</a> (PDF, 16 MB): il
          libretto di Cambusa Critica pubblicato con ATS Milano nel 2016, con il perché e il come di una cambusa
          sana, le porzioni per branca e un ricettario.
        </li>
        <li>
          <a href={LINEE_GUIDA_CREA_URL}>Linee guida per una sana alimentazione</a> del CREA (2018), con le
          porzioni e le frequenze consigliate anche per bambini e ragazzi.
        </li>
      </ul>
    </article>
  )
}
