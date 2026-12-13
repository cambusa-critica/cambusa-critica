import { Link } from 'react-router'

export default function SpesaCritica() {
  return (
    <article className="text">
      <Link to="/strumenti" className="back">← Strumenti</Link>
      <h1>Spesa critica</h1>
      <p>
        Le <strong>Cambuse Critiche</strong> sono una proposta per tutti i gruppi scout: portare il consumo critico e
        consapevole nei campi. Con centinaia di migliaia di associati, le associazioni scout italiane hanno i numeri
        per spostare i consumi verso produttori più etici.
      </p>

      <h2>Cos'è il consumo critico</h2>
      <p>
        Se compriamo senza pensarci tutto quello che la pubblicità ci propone, finiamo per sostenere prodotti
        ottenuti con lo sfruttamento delle persone e il degrado dell'ambiente. Chi consuma in modo critico si chiede:
      </p>
      <ul>
        <li>chi produce quello che compro, e chi lo porta nei negozi?</li>
        <li>come tratta i suoi lavoratori? che rapporti ha con i paesi poveri?</li>
        <li>rispetta l'ambiente? quanta strada ha fatto il prodotto?</li>
        <li>le informazioni che dà sono trasparenti e affidabili?</li>
      </ul>
      <p>
        Scegliendo cosa comprare e cosa lasciare sullo scaffale segnaliamo alle imprese i comportamenti che
        approviamo e quelli che no, sosteniamo chi produce in modo corretto e ostacoliamo gli altri.
      </p>

      <h2>Commercio equo e reti di consumo</h2>
      <p>
        Il <strong>commercio equo e solidale</strong> garantisce ai produttori un giusto guadagno e condizioni di lavoro
        dignitose, elimina le intermediazioni speculative e sostiene progetti di sviluppo locale. Lo trovi nelle{' '}
        <strong>Botteghe del Mondo</strong>: per caffè, tè, cacao, zucchero di canna e cioccolato.
      </p>
      <p>
        I <strong>Gruppi di Acquisto Solidale (GAS)</strong> comprano insieme direttamente dai produttori: piccoli
        produttori locali, biologici, cooperative sociali. Molti GAS sono disponibili a rifornire anche un campo scout:
        vale la pena chiedere a quello della propria zona.
      </p>

      <h2>Passi verso una cambusa critica</h2>
      <ul>
        <li>Scegli prodotti di stagione e, quando puoi, locali: guarda il <Link to="/strumenti/stagione">calendario</Link>.</li>
        <li>Preferisci cibi in cui si riconosce la materia prima: carne fresca e magra invece di salsicce, wurstel, salumi e carne in scatola.</li>
        <li>Compra all'ingrosso e sfuso quando possibile: meno imballaggi e meno rifiuti al campo.</li>
        <li>Calcola bene le dosi (è quello che fa la lista della spesa di Cambusa Critica) per non buttare cibo.</li>
        <li>Acqua del rubinetto o della fonte, se è potabile, al posto delle bottiglie.</li>
      </ul>

      <h2>Leggere l'etichetta</h2>
      <p>L'etichetta serve a difendere chi compra. Le cose da guardare:</p>
      <ul>
        <li>gli <strong>ingredienti</strong> sono elencati dal più abbondante al meno abbondante: se lo zucchero è tra i primi, è un dolce;</li>
        <li>gli <strong>allergeni</strong> sono evidenziati nell'elenco degli ingredienti;</li>
        <li>"<strong>da consumarsi entro</strong>" è una scadenza vera; "<strong>da consumarsi preferibilmente entro</strong>" indica solo che dopo quella data il prodotto può perdere un po' di qualità, ma resta sicuro;</li>
        <li>l'<strong>origine</strong> della materia prima e il produttore;</li>
        <li>la tabella nutrizionale: grassi, zuccheri e sale per 100 g.</li>
      </ul>

      <h2>Il cibo spazzatura</h2>
      <p>
        "Cibo spazzatura" (in inglese <em>junk food</em>) è il cibo poco salutare e di scarso valore nutritivo, per lo
        più prodotto e pubblicizzato dalle grandi industrie. Si riconosce perché è:
      </p>
      <ul>
        <li>molto grasso, molto salato o molto zuccherato, e molto saporito;</li>
        <li>povero di fibre e vitamine;</li>
        <li>pieno di additivi;</li>
        <li>economico e molto pubblicizzato.</li>
      </ul>
      <p>
        Le bibite dolci, lisce o gassate, sono quasi solo acqua con zucchero o edulcoranti, coloranti, additivi e
        anidride carbonica: tante calorie senza vitamine né nutrienti, più lattine e bottiglie di plastica da smaltire.
      </p>
    </article>
  )
}
