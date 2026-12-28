type Listener = { remove: () => Promise<void> }

/**
 * Tiene vivo un ascoltatore di un plugin Android. Capacitor li toglie tutti quando la pagina comincia a caricarsi, e su
 * un telefono lento lo fa dopo che l'app è già partita: ci si registra di nuovo dopo qualche secondo e al primo tocco.
 * Sempre uno alla volta (prima si toglie il precedente), per non rispondere due volte allo stesso evento; quelli
 * arrivati mentre nessuno ascolta li conserva Capacitor e li consegna alla registrazione successiva.
 */
export function keepListening(add: () => Promise<Listener>, target: EventTarget = window) {
  let last: Listener | undefined
  let queue = Promise.resolve()
  const listen = () => {
    queue = queue.then(async () => {
      await last?.remove()
      last = undefined
      last = await add()
    }).catch(() => {})
  }
  listen()
  setTimeout(listen, 4000)
  target.addEventListener('pointerdown', listen, { once: true, capture: true })
}
