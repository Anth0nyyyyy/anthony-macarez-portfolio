# Portfolio — Anthony Macarez

Site perso one-page généré à partir du CV (version sombre). React 18 + TypeScript + Vite, zéro dépendance UI.

## Lancer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sortie dans dist/
npm run preview
```

## Modifier le contenu

Tout le texte est dans `src/data/cv.ts` : expériences, compétences, formation, liens.

- `liveSite` : URL du site en prod → affiche le bouton « Voir le site en prod ».
- `cvPdf` : dépose ton CV PDF dans `public/` et mets son nom ici → bouton « CV en PDF ».
- Couleur d'accent : `--red` dans `src/styles.css` (site) et `--accent` dans le bloc `@media print` (CV imprimé).
- CV imprimé : `src/PrintCv.tsx`, une page A4, généré depuis les mêmes données.

## CI

Le workflow `.github/workflows/ci.yml` build le site (`tsc` + `vite build`) à chaque push sur `main` et à chaque pull request. Le site construit est téléchargeable dans l'onglet Actions (artifact `site`, gardé 7 jours).

## Déployer

Le repo est privé : le code reste privé, mais le site déployé, lui, est public.

- **GitHub Pages** : demande un compte GitHub Pro pour un repo privé. Settings → Pages → Source : *GitHub Actions*, puis Actions → *Deploy to GitHub Pages* → *Run workflow* (`.github/workflows/deploy.yml`, lancement manuel).
- **Vercel / Netlify** (gratuit, même avec un repo privé) : import du repo, preset Vite, build `npm run build`, dossier `dist`.

## Structure

```
src/
  data/cv.ts    contenu
  App.tsx       sections
  Icon.tsx      icônes SVG inline
  styles.css    thème + responsive
public/
  photo.jpg, favicon.svg
```
