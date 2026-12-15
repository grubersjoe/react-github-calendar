import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/react-github-calendar/' : undefined,
  server: {
    port: 8080,
    host: true,
  },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 1024,
  },
})
