import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dans Docker, l'API s'appelle "api" sur le réseau interne ; en local hors Docker, localhost.
const apiUrl = process.env.API_URL || 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Le front appelle /api/... et Vite redirige vers le back : pas de souci de CORS en dev.
    proxy: {
      '/api': apiUrl,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
