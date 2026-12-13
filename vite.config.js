import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El navegador solo habla con Vite; Vite reenvía /api al backend. Así no hace falta CORS.
const proxy = {
  '/api': process.env.BACKEND_URL ?? 'http://localhost:8081',
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
})
