import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'public/build',
    manifest: true,
    rollupOptions: {
      input: {
        app: resolve(__dirname, 'assets/app.js'),
      },
    },
  },
  server: {
    origin: 'http://localhost:5173',
  },
})
