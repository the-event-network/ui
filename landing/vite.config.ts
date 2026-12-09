import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Builds put the landing bundle under /landing/ so /assets/* stays free for the
  // proxied app. Dev/preview serve the landing at / so the SPA routes match.
  base: command === 'build' ? '/landing/' : '/',
}))
