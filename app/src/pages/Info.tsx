import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import Aspetto from '../components/Aspetto'
import SulTelefono from '../components/SulTelefono'
import { isNative } from '../lib/native'
import { LINEE_GUIDA_CREA_URL, MANUALE_URL } from '../lib/fonti'

export default function Info() {
  const [params] = useSearchParams()
  const section = params.get('vai')
  useEffect(() => { if (section === 'allergie') document.getElementById('allergie')?.scrollIntoView() }, [section])
  return (
    <section className="panel prose">
      <h1>Cos'è Cambusa Critica</h1>
      <p>
        Cambusa Critica aiuta capi e cambusieri scout a preparare menù <strong>sani ed equilibrati</strong> per
        campi e uscite, con attenzione a <strong>stagionalità</strong>, <strong>consumo critico</strong> e{' '}
        <strong>sprechi</strong>. È gratuita, senza pubblicità e non raccoglie dati: tutto quello che inserisci
        resta sul tuo dispositivo (<a href={`${import.meta.env.BASE_URL}privacy.html`}>informativa sulla privacy</a>).
      </p>
      <h2>Aspetto</h2>
      <Aspetto />
      {!isNative && (
        <>
          <h2>Sul telefono e senza rete</h2>
          <SulTelefono />
        </>
      )}
      <h2 id="allergie">Allergie e celiachia: leggi prima di usare l'app</h2>
      <p>
        <strong>Le ricette e i menù di Cambusa Critica non sono pensati per celiaci</strong>, né per chi ha allergie o
        intolleranze. L'app fa solo un filtro: riconosce gli ingredienti che di solito contengono glutine o altri allergeni e
        mostra le ricette con ingredienti che non dovrebbero averne. Non è una garanzia e non sostituisce una dieta.
      </p>
      <ul>
        <li>Le indicazioni possono contenere errori e non sono state controllate da medici, dietisti o associazioni di pazienti.</li>
        <li>L'app non conosce le marche che compri: leggi l'etichetta di ogni prodotto, anche se non è segnalato.</li>
        <li>L'app non tiene conto delle contaminazioni in cucina, che per un celiaco contano quanto gli ingredienti.</li>
        <li>Se nel gruppo c'è un celiaco o un allergico, concorda il menù con la famiglia e, nel dubbio, chiedi al medico.</li>
      </ul>
      <p>
        La scelta di ciò che si compra, si cucina e si serve resta di chi organizza e di chi cucina. Per la celiachia fai riferimento
        all'<a href="https://www.celiachia.it/dieta-senza-glutine/labc-della-dieta-del-celiaco/">Associazione Italiana Celiachia</a>.
      </p>
      <h2>Chi siamo</h2>
      <p>
        Cambusa Critica è un progetto dell'<strong>Associazione Pace e Scoutismo Segrate (APES)</strong>.
      </p>
      <p>
        L'app di Cambusa Critica si è classificata al <strong>terzo posto</strong> nel concorso nazionale{' '}
        <strong>eHealth4All</strong> (2017), dedicato alle migliori soluzioni digitali per la salute e la
        prevenzione.
      </p>
      <p>
        ATS Milano ha sostenuto il progetto anche con la stampa del manuale <em>“Cambusa critica, manuale di
        cucina equa e solidale, salutare e sostenibile”</em>, distribuito a tutti i gruppi scout della Lombardia.
        Puoi <a href={MANUALE_URL}>scaricare il manuale</a> (PDF, 16 MB).
      </p>
      <h2>Fonti</h2>
      <p>
        Le calorie degli ingredienti vengono dalle{' '}
        <a href="https://www.alimentinutrizione.it/tabelle-nutrizionali">Tabelle di composizione degli alimenti</a>{' '}
        del CREA – Centro di ricerca Alimenti e Nutrizione e, per gli alimenti che lì mancano, da{' '}
        <a href="https://fdc.nal.usda.gov/">FoodData Central</a> dell’USDA. La valutazione dei menù segue le{' '}
        <a href={LINEE_GUIDA_CREA_URL}>Linee guida per una sana alimentazione</a> (CREA, 2018). Le kcal indicate per le ricette sono una
        stima per la dose di base, cioè per un bambino di 10 anni.
      </p>
      <h2>Contatti</h2>
      <p>
        Hai una ricetta da proporre? Usa il <Link to="/proponi">modulo per le proposte</Link>. Hai trovato un
        errore o hai un suggerimento? Scrivici a{' '}
        <a href="mailto:cambusecritiche.ricette@gmail.com">cambusecritiche.ricette@gmail.com</a>.
      </p>
      <h2>Codice e licenze</h2>
      <p>
        Il progetto è open source:{' '}
        <a href="https://github.com/cambusa-critica/cambusa-critica">github.com/cambusa-critica/cambusa-critica</a>.
        Codice con licenza GPL-3.0, contenuti con licenza CC BY-NC-SA 4.0.
      </p>
      <p className="muted">Versione {__APP_VERSION__}</p>
    </section>
  )
}
