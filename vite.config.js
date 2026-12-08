import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: [
      '.ngrok-free.app', // Permite cualquier subdominio dinámico de ngrok
      // O si prefieres poner tu dominio exacto: 'tu-subdominio.ngrok-free.app'
    ]
  }
})

