import { Component, type ReactNode } from 'react'

/**
 * Se una pagina va in errore (per esempio per un menù salvato danneggiato), invece della pagina bianca
 * mostra un messaggio e permette di tornare alla home: i menù salvati restano dove sono.
 */
export default class ErroreApp extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false }

  static getDerivedStateFromError() {
    return { error: true }
  }

  componentDidCatch(e: unknown) {
    console.error(e)
  }

  render() {
    if (!this.state.error) return this.props.children
    const home = () => {
      location.hash = '#/'
      location.reload()
    }
    return (
      <main style={{ padding: '2rem 1rem', maxWidth: '36rem', margin: '0 auto' }}>
        <h1>Qualcosa è andato storto</h1>
        <p>Questa pagina non si è aperta. I tuoi menù salvati non sono stati toccati.</p>
        <p>Se succede ancora, scrivici a cambusecritiche.ricette@gmail.com dicendo cosa stavi facendo.</p>
        <p><button className="primary" onClick={home}>Torna alla home</button></p>
      </main>
    )
  }
}
