/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Lee los alias de "paths" en tsconfig.app.json (@/* → src/*)
    tsconfigPaths: true,
  },
  test: {
    // Solo lógica pura: sin DOM.
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Vitest vacía los CSS; las pruebas de colores por materia leen su texto con `?raw`.
    css: { include: [/\.css\?raw$/] },
  },
})
