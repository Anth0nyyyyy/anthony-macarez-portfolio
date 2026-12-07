import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' : le build fonctionne aussi bien à la racine d'un domaine
// que dans un sous-dossier (GitHub Pages : /nom-du-repo/).
export default defineConfig({
  plugins: [react()],
  base: './',
  // trois pages : le portfolio et les deux pages légales
  build: { rollupOptions: { input: ['index.html', 'mentions-legales.html', 'confidentialite.html'] } },
});
