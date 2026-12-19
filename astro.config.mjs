import { defineConfig } from 'astro/config';

// Site statique : chaque page de src/pages/ devient un fichier HTML dans dist/.
// format 'file' : mentions-legales.astro donne mentions-legales.html (les liens existants restent valides).
export default defineConfig({
  site: 'https://anth0nyyyyy.github.io',
  build: { format: 'file' },
});
