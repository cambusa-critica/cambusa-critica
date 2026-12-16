/** Icone semplici a tratto (24×24), per la barra di navigazione e i pasti. */
const PATHS: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5',
  crea: 'M12 5v14M5 12h14',
  menu: 'M7 4h10a1 1 0 0 1 1 1v15l-6-3-6 3V5a1 1 0 0 1 1-1Z',
  modelli: 'M4 5h16v14H4zM4 10h16M10 10v9',
  ricette: 'M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-1.7 1.5-2.5 4-2.5 7h2.5v11',
  strumenti: 'M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5Z',
  stagione: 'M5 19C5 10 10 5 19 5c0 9-5 14-14 14ZM5 19l9-9',
  sano: 'M12 8c-1.2-1.6-3.2-2.2-5-1.3-3 1.5-3.2 6-1.2 9.8 1.5 2.8 3.6 3.8 6.2 2.9 2.6.9 4.7-.1 6.2-2.9 2-3.8 1.8-8.3-1.2-9.8-1.8-.9-3.8-.3-5 1.3Zm0 0c0-2 .8-3.6 2.5-4.5',
  spesa: 'M5 8h14l-1.3 11.2a1 1 0 0 1-1 .8H7.3a1 1 0 0 1-1-.8ZM9 10V6.5a3 3 0 0 1 6 0V10',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v6M12 7.5v.5',
  // pasti
  colazione: 'M5 9.5h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5ZM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.6.9-.6 1.8 0 2.7M12 3.5c-.6.9-.6 1.8 0 2.7',
  pranzo: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  merenda: 'M12 7.5c-1.5-1-3.8-1.3-5.4 0-2.2 1.8-2 5.9-.2 9.1 1.4 2.4 3.2 3.9 5.6 2.9 2.4 1 4.2-.5 5.6-2.9 1.8-3.2 2-7.3-.2-9.1-1.6-1.3-3.9-1-5.4 0Zm0 0c0-2 .7-3.4 2.2-4.2',
  cena: 'M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10Z',
}

export default function Icon({ name, size = 24 }: { name: keyof typeof PATHS | string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
