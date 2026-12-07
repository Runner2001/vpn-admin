import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves a project site from https://<user>.github.io/<repo>/,
// so every asset URL has to start with the repo name. Change this if you rename the repo.
const REPO_NAME = 'vpn-admin'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? `/${REPO_NAME}/` : '/',
}))
