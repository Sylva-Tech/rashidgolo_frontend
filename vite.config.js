import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  ssr: { externalConditions: ['import'], resolve: { conditions: ['module', 'import', 'development'] } },
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020' }
});
