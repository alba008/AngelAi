import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This helps Vite prebundle the correct Apollo ESM entry (with hooks)
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['@apollo/client', 'tslib'],
  },
  resolve: {
    dedupe: ['react', 'react-dom', '@apollo/client'],
   
  server: {
      port: 5174,
      strictPort: true, // fail instead of switching ports
    }
  },
})
