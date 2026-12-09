import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
     plugins: [react()],
     resolve: {
          alias: {
               // eslint-disable-next-line no-undef
               '@': path.resolve(__dirname, './src')
          }
     },
     // Development-only forwarding for the existing relative /api requests.
     // Production builds and application routes are unchanged.
     server: {
          proxy: {
               '/api': 'http://localhost:3000'
          }
     }
})
