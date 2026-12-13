export default function Info() {
  return (
    <section className="panel prose">
      <h1>Cos'è Cambusa Critica</h1>
      <p>
        Cambusa Critica aiuta capi e cambusieri scout a preparare menù <strong>sani ed equilibrati</strong> per
        campi e uscite, con attenzione a <strong>stagionalità</strong>, <strong>consumo critico</strong> e{' '}
        <strong>sprechi</strong>. È gratuita, senza pubblicità e non raccoglie dati: tutto quello che inserisci
        resta sul tuo dispositivo.
      </p>
      <h2>Contatti</h2>
      <p>
        Hai una ricetta da proporre o hai trovato un errore? Scrivici a{' '}
        <a href="mailto:cambusecritiche.ricette@gmail.com">cambusecritiche.ricette@gmail.com</a>.
      </p>
      <h2>Codice e licenze</h2>
      <p>
        Il progetto è open source:{' '}
        <a href="https://github.com/cambusa-critica/cambusa-critica">github.com/cambusa-critica/cambusa-critica</a>.
        Codice con licenza GPL-3.0, contenuti con licenza CC BY-NC-SA 4.0.
      </p>
      <p className="muted">Versione {__APP_VERSION__} (in sviluppo)</p>
    </section>
  )
}
