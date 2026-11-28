/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Lee los alias de "paths" en tsconfig.app.json (@/* → src/*)
    tsconfigPaths: true,
  },
  test: {
    // Solo lógica pura: sin DOM.
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
