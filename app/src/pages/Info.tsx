import { Link } from 'react-router'
import SulTelefono from '../components/SulTelefono'
import { isNative } from '../lib/native'
import { LINEE_GUIDA_CREA_URL, MANUALE_URL } from '../lib/fonti'

export default function Info() {
  return (
    <section className="panel prose">
      <h1>Cos'è Cambusa Critica</h1>
      <p>
        Cambusa Critica aiuta capi e cambusieri scout a preparare menù <strong>sani ed equilibrati</strong> per
        campi e uscite, con attenzione a <strong>stagionalità</strong>, <strong>consumo critico</strong> e{' '}
        <strong>sprechi</strong>. È gratuita, senza pubblicità e non raccoglie dati: tutto quello che inserisci
        resta sul tuo dispositivo (<a href={`${import.meta.env.BASE_URL}privacy.html`}>informativa sulla privacy</a>).
      </p>
      {!isNative && (
        <>
          <h2>Sul telefono e senza rete</h2>
          <SulTelefono />
        </>
      )}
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
        del CREA – Centro di ricerca Alimenti e Nutrizione. La valutazione dei menù segue le{' '}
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
