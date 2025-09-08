import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
   build: {
    outDir: 'build', // change output folder from dist → build
  },
})
