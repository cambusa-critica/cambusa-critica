import { useEffect, useReducer } from 'react'
import { isNative } from '../lib/native'
import { canInstall, install, isInstalled, onInstallChange, PLAY_URL } from '../lib/installa'

/**
 * Come avere Cambusa Critica sul telefono (solo nel browser): la web app si installa e funziona senza rete;
 * su Android c'è anche l'app del Play Store, che non è obbligatoria.
 */
export default function SulTelefono() {
  const [, refresh] = useReducer((x: number) => x + 1, 0)
  useEffect(() => onInstallChange(refresh), [])
  if (isNative) return null
  const installed = isInstalled()
  return (
    <div className="sul-telefono">
      <p>
        Cambusa Critica funziona <strong>anche senza connessione</strong>: dopo la prima apertura puoi usarla al
        campo anche dove non c'è rete.
      </p>
      {!installed && (
        <>
          <p>
            <strong>Non serve scaricare niente:</strong> puoi installare questa web app sul telefono o sul computer e
            aprirla dalla sua icona, come un'app.
          </p>
          {canInstall()
            ? <p><button className="primary" onClick={() => install()}>Installa Cambusa Critica</button></p>
            : (
              <ul>
                <li><strong>Android</strong> (Chrome): menu ⋮ in alto a destra → «Installa app» o «Aggiungi a schermata Home».</li>
                <li><strong>iPhone e iPad</strong> (Safari): pulsante Condividi → «Aggiungi alla schermata Home».</li>
                <li><strong>Computer</strong> (Chrome o Edge): icona di installazione nella barra dell'indirizzo.</li>
              </ul>
            )}
        </>
      )}
      <p>
        Su Android c'è anche l'app su Google Play: fa le stesse cose e non è obbligatoria. In più tiene i menù al
        riparo dalla pulizia dei dati del browser e recupera quelli salvati con la vecchia versione dell'app.
      </p>
      {/* badge ufficiale di Google, da non modificare (altezza minima 28 px, margine di 1/4 dell'altezza) */}
      <p className="play-badge">
        <a href={PLAY_URL} target="_blank" rel="noopener">
          <img src={`${import.meta.env.BASE_URL}google-play-badge-it.png`} alt="Disponibile su Google Play" width={168} height={65} />
        </a>
        <span className="muted small">Google Play e il logo Google Play sono marchi di Google LLC.</span>
      </p>
      <p className="muted small">
        I menù restano salvati nel browser di questo dispositivo: se cancelli i dati di navigazione si perdono.
        Su iPhone e iPad, se non installi la web app, Safari può cancellarli da solo quando non la usi per 7 giorni.
        Per tenerne una copia, o per passarli dalla web app all'app e viceversa, usa «Esporta» e «Importa da file»
        in «I miei menù».
      </p>
    </div>
  )
}
