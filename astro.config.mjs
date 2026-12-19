import { defineConfig } from 'astro/config';

// GitHub Pages sert le site dans un sous-dossier au nom du dépôt (/anthony-macarez-portfolio/),
// sauf pour un dépôt nommé <compte>.github.io, servi à la racine. GITHUB_REPOSITORY est fourni par
// GitHub Actions ; en local, le site est à la racine.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1];
const base = repo && !repo.endsWith('.github.io') ? `/${repo}` : '/';

// format 'file' : mentions-legales.astro donne mentions-legales.html.
export default defineConfig({
  site: 'https://anth0nyyyyy.github.io',
  base,
  build: { format: 'file' },
});
