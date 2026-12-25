import { defineConfig, loadEnv } from 'vite'
import { localFollowUpApi } from './scripts/local-follow-up-api.mjs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'
import process from 'node:process'
import fluidPx from './scripts/postcss-fluid-px.mjs'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [react(), tailwindcss(), command === 'serve' && mode === 'development' && localFollowUpApi(loadEnv(mode, process.cwd(), ''))],
  css: { postcss: { plugins: [fluidPx()] } },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))
