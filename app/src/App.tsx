import { useEffect, useLayoutEffect, useRef } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router'
import Avviso31 from './components/Avviso31'
import Icon from './components/Icon'
import CreaMenu from './pages/CreaMenu'
import Home from './pages/Home'
import InArrivo from './pages/InArrivo'
import Importa from './pages/Importa'
import Info from './pages/Info'
import MangiareSano from './pages/MangiareSano'
import MieiMenu from './pages/MieiMenu'
import MioMenu from './pages/MioMenu'
import Modelli from './pages/Modelli'
import Modello from './pages/Modello'
import Passa from './pages/Passa'
import Proponi from './pages/Proponi'
import Ricetta from './pages/Ricetta'
import Ricette from './pages/Ricette'
import Scrivi from './pages/Scrivi'
import SpesaCritica from './pages/SpesaCritica'
import Stagione from './pages/Stagione'
import { StampaMenu, StampaModello } from './pages/Stampa'
import Strumenti from './pages/Strumenti'

const NAV = [
  { to: '/', label: 'Home', short: 'Home', icon: 'home', end: true },
  { to: '/crea', label: 'Crea menù', short: 'Crea', icon: 'crea' },
  { to: '/menu', label: 'I miei menù', short: 'I miei', icon: 'menu' },
  { to: '/modelli', label: 'Menù modello', short: 'Modelli', icon: 'modelli' },
  { to: '/ricette', label: 'Ricette', short: 'Ricette', icon: 'ricette' },
  { to: '/strumenti', label: 'Strumenti', short: 'Strumenti', icon: 'strumenti' },
  { to: '/info', label: 'Info', short: 'Info', icon: 'info' },
]

/**
 * A ogni cambio di pagina si torna in cima (tranne quando cambia solo la scheda ?vista=…);
 * tornando indietro, invece, si ritrova la pagina nel punto in cui la si era lasciata.
 */
function ScrollToTop() {
  const location = useLocation()
  const navType = useNavigationType()
  const positions = useRef(new Map<string, number>())
  const lastY = useRef(0)
  const prevKey = useRef<string | null>(null)
  const prevPath = useRef<string | null>(null)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const onScroll = () => { lastY.current = window.scrollY }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useLayoutEffect(() => {
    // posizione della pagina che si sta lasciando, letta prima che la nuova la cambi
    if (prevKey.current) positions.current.set(prevKey.current, lastY.current)
    const samePage = prevPath.current === location.pathname
    prevKey.current = location.key
    prevPath.current = location.pathname
    const saved = positions.current.get(location.key)
    if (navType === 'POP' && saved !== undefined) window.scrollTo(0, saved)
    else if (!samePage) window.scrollTo(0, 0)
    lastY.current = window.scrollY
  }, [location.key, location.pathname, navType])
  return null
}

/**
 * Rende disponibili al CSS le altezze della barra in alto (--topbar-h) e di quella in basso del telefono
 * (--nav-bottom-h), per ciò che resta attaccato a loro mentre si scorre.
 */
function useBarHeights() {
  useEffect(() => {
    const bars = [['.topbar', '--topbar-h'], ['.nav-bottom', '--nav-bottom-h']] as const
    const set = () => bars.forEach(([sel, v]) => document.documentElement.style.setProperty(v,
      `${(document.querySelector(sel) as HTMLElement | null)?.offsetHeight ?? 0}px`))
    set()
    const ro = new ResizeObserver(set)
    bars.forEach(([sel]) => { const el = document.querySelector(sel); if (el) ro.observe(el) })
    window.addEventListener('resize', set)
    return () => { ro.disconnect(); window.removeEventListener('resize', set) }
  }, [])
}

export default function App() {
  useBarHeights()
  return (
    <HashRouter>
      <ScrollToTop />
      <header className="topbar">
        <NavLink to="/" className="brand">
          <img src="./icon-192.png" alt="" width={36} height={36} />
          <span className="brand-text">
            <span>Cambusa Critica</span>
            <small><span>menù sani, menù etici:</span> <span>una sfida per capi e campi scout</span></small>
          </span>
        </NavLink>
        <nav className="nav-top" aria-label="Navigazione principale">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}><Icon name={n.icon} size={22} />{n.label}</NavLink>
          ))}
        </nav>
        <NavLink to="/info" className="info-link" aria-label="Info">
          <Icon name="info" />
        </NavLink>
      </header>
      <main>
        <Avviso31 />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/crea" element={<CreaMenu />} />
          <Route path="/menu" element={<MieiMenu />} />
          <Route path="/menu/:id" element={<MioMenu />} />
          <Route path="/menu/:id/stampa" element={<StampaMenu />} />
          <Route path="/menu/:id/passa" element={<Passa />} />
          <Route path="/importa/:dati" element={<Importa />} />
          <Route path="/modelli" element={<Modelli />} />
          <Route path="/modelli/:id" element={<Modello />} />
          <Route path="/modelli/:id/stampa" element={<StampaModello />} />
          <Route path="/ricette" element={<Ricette />} />
          <Route path="/ricette/:id" element={<Ricetta />} />
          <Route path="/scrivi" element={<Scrivi />} />
          <Route path="/scrivi/:id" element={<Scrivi />} />
          <Route path="/proponi" element={<Proponi />} />
          <Route path="/strumenti" element={<Strumenti />} />
          <Route path="/strumenti/stagione" element={<Stagione />} />
          <Route path="/strumenti/mangiare-sano" element={<MangiareSano />} />
          <Route path="/strumenti/spesa-critica" element={<SpesaCritica />} />
          <Route path="/info" element={<Info />} />
          <Route path="*" element={<InArrivo />} />
        </Routes>
      </main>
      <nav className="nav-bottom" aria-label="Navigazione">
        {NAV.filter((n) => n.icon !== 'info' && n.icon !== 'strumenti').map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}>
            <Icon name={n.icon} />
            <span>{n.short}</span>
          </NavLink>
        ))}
      </nav>
    </HashRouter>
  )
}
