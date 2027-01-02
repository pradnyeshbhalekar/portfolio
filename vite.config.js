import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'



// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),],
  build: {
    // the portfolio, the posts at /cooking/, and the studio at /upload/ where posts are made
    rollupOptions: { input: ['index.html', 'cooking/index.html', 'upload/index.html'] },
  },
})
