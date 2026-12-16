import { useEffect } from 'react'
import { Link } from 'react-router'
import { importLegacyMenus, type Import31 } from '../lib/importa31'
import { isNative } from '../lib/native'
import { useStored } from '../lib/useStored'

/**
 * Nell'app Android, al primo avvio dopo l'aggiornamento dalla 3.1: importa una volta i menù salvati con la
 * vecchia app e lo dice con un avviso, finché non viene letto.
 */
export default function Avviso31() {
  const [imp, setImp] = useStored<Import31 | null>('import-3.1', null)
  useEffect(() => {
    if (!isNative || imp) return
    importLegacyMenus()
      .then(setImp)
      .catch(() => setImp({ count: 0, skipped: 0, seen: true }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!imp || imp.seen || imp.count === 0) return null
  const close = () => setImp({ ...imp, seen: true })
  return (
    <div className="nota-scarti avviso-31 no-print" role="status">
      <p>
        Abbiamo ritrovato <strong>{imp.count === 1 ? 'un menù salvato' : `${imp.count} menù salvati`}</strong> con
        la versione precedente di Cambusa Critica: {imp.count === 1 ? 'lo trovi' : 'li trovi'} in «I miei menù»,
        con «(versione 3.1)» nel nome.
        {imp.skipped > 0 && ` ${imp.skipped === 1 ? 'Un piatto non è stato ritrovato' : `${imp.skipped} piatti non sono stati ritrovati`}: controlla i menù.`}
      </p>
      <p>
        <Link className="mini" to="/menu" onClick={close}>Apri I miei menù</Link>{' '}
        <button className="mini" onClick={close}>Ok</button>
      </p>
    </div>
  )
}
