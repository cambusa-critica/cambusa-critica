/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const dataDir = fileURLToPath(new URL('../data', import.meta.url))

// Su GitHub Pages il sito vive in /cambusa-critica/; in locale e in Capacitor alla radice.
const base = process.env.BASE_PATH ?? '/'
// Nell'app Android (Capacitor) i file sono già sul telefono: niente service worker.
const native = process.env.CAPACITOR === '1'
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(version) },
  resolve: { alias: { '@data': dataDir } },
  build: { chunkSizeWarningLimit: 800 }, // i dati (ricette, ingredienti) sono nel bundle per l'uso offline
  server: { fs: { allow: ['..'] }, host: true },
  plugins: [
    react(),
    VitePWA({
      disable: native,
      registerType: 'autoUpdate',
      includeAssets: ['icon-64.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Cambusa Critica',
        short_name: 'Cambusa Critica',
        description: 'Menù sani, equilibrati ed etici per campi e uscite scout',
        lang: 'it',
        theme_color: '#4c6f3a',
        background_color: '#eee5d0',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,json}'], navigateFallbackDenylist: [/privacy\.html$/] },
    }),
  ],
  test: { css: true, environment: 'node' },
})
