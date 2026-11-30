import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' 讓產出的檔案可以部署在 GitHub Pages 任何子路徑下（搭配 HashRouter）
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
