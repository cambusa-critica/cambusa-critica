import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import ErroreApp from './components/ErroreApp'
import { initNative } from './lib/native'
import { startTema } from './lib/tema'
import './lib/installa' // prende subito l'avviso «si può installare» del browser

startTema()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErroreApp>
      <App />
    </ErroreApp>
  </StrictMode>,
)

initNative()
