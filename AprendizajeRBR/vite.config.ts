import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Lee los alias de "paths" en tsconfig.app.json (@/* → src/*)
    tsconfigPaths: true,
  },
})
