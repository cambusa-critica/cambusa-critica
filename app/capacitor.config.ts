import type { CapacitorConfig } from '@capacitor/cli'

// Stesso identificativo della vecchia app su Google Play (versione 3.1, versionCode 24),
// così la nuova versione può essere pubblicata come aggiornamento.
const config: CapacitorConfig = {
  appId: 'org.qtproject.example.CambusaCritica',
  appName: 'Cambusa Critica',
  webDir: 'dist',
  android: { backgroundColor: '#eee5d0' },
}

export default config
