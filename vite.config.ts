import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

if (!process.env.BROWSER) {
  process.env.BROWSER = 'chrome'
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    open: true,
    port: 5173,
    strictPort: true,
  },
})
