import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [react()],
  // Local builds and previews are served at `/`. GitHub Pages sets its project-site path in CI.
  base: process.env.VITE_BASE_PATH ?? '/',
}))
