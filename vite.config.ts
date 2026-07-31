import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ command }) => ({
  // Em produção o app vive em https://<usuario>.github.io/gerador-de-qr-code/.
  // No dev continua na raiz. Para outro destino: npm run build -- --base=/
  base: command === 'build' ? '/gerador-de-qr-code/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5273,
    strictPort: true,
  },
}))
