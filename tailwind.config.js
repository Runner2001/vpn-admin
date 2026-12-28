import { tailwindTheme } from './src/styles/tokens.meta.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Generated from the live Figma export by `npm run tokens:sync`.
    // Do not duplicate token values here.
    extend: tailwindTheme,
  },
  plugins: [],
}
