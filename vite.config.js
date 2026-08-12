import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// No build (produção), servimos a partir de /gif/ para funcionar no GitHub
// Pages (https://<usuario>.github.io/gif/). Em dev continua na raiz.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/gif/' : '/',
  plugins: [react()],
}))
