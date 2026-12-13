import { HashRouter, NavLink, Route, Routes } from 'react-router'
import CreaMenu from './pages/CreaMenu'
import Home from './pages/Home'
import MioMenu from './pages/MioMenu'
import Info from './pages/Info'
import Modelli from './pages/Modelli'
import Modello from './pages/Modello'
import InArrivo from './pages/InArrivo'
import Ricetta from './pages/Ricetta'
import Ricette from './pages/Ricette'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/crea', label: 'Crea menù' },
  { to: '/menu', label: 'Il mio menù' },
  { to: '/modelli', label: 'Menù modello' },
  { to: '/ricette', label: 'Ricette' },
  { to: '/info', label: 'Info' },
]

export default function App() {
  return (
    <HashRouter>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <img src="./icon-64.png" alt="" width={36} height={36} />
          <span>Cambusa Critica</span>
        </NavLink>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ricette" element={<Ricette />} />
          <Route path="/ricette/:id" element={<Ricetta />} />
          <Route path="/crea" element={<CreaMenu />} />
          <Route path="/menu" element={<MioMenu />} />
          <Route path="/modelli" element={<Modelli />} />
          <Route path="/modelli/:id" element={<Modello />} />
          <Route path="/info" element={<Info />} />
          <Route path="*" element={<InArrivo />} />
        </Routes>
      </main>
    </HashRouter>
  )
}
