import { Link } from 'react-router'

export default function InArrivo() {
  return (
    <section className="panel">
      <h1>In arrivo</h1>
      <p>Questa sezione è in fase di riscrittura per la nuova versione di Cambusa Critica.</p>
      <p>
        Intanto puoi consultare le <Link to="/ricette">ricette</Link>.
      </p>
    </section>
  )
}
