import { Link } from 'react-router'

/**
 * Avviso da mostrare ovunque si parli di celiaci o di glutine: l'app non è uno strumento per la dieta di un celiaco.
 * Il testo completo è nella pagina Info (stesso senso anche in AVVISO_CELIACI, per i testi condivisi e la stampa).
 */
export default function AvvisoCeliaci() {
  return (
    <div className="nota-scarti avviso-celiaci" role="note">
      <p>
        <strong>Ricette e menù non sono pensati per celiaci.</strong> L'app fa solo un filtro sugli ingredienti che non dovrebbero
        contenere glutine: può sbagliare, e non sa niente di marche e contaminazioni. Controlla ogni etichetta e decidi con la
        famiglia. <Link to="/info?vai=allergie">Leggi le avvertenze</Link>
      </p>
    </div>
  )
}
