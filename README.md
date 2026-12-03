# Portfolio — Anthony Macarez

Mon site perso : https://anth0nyyyyy.github.io/anthony-macarez-portfolio/

Une seule page avec mes projets, mon parcours et un CV imprimable. Fait avec React 18, TypeScript et Vite, sans librairie de composants.

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sortie dans dist/
```

## Contenu

Les textes (expériences, compétences, formation, liens) sont dans `src/data/cv.ts`. Le site et le CV imprimé lisent les mêmes données.

Le bouton « Télécharger le CV » lance l'impression : une feuille de style `@media print` cache le site et affiche une version A4 du CV (`src/PrintCv.tsx`), qu'on peut enregistrer en PDF.

## CI / déploiement

- `.github/workflows/ci.yml` : build (`tsc` + `vite build`) à chaque push sur `main` et à chaque pull request.
- `.github/workflows/deploy.yml` : déploiement sur GitHub Pages à chaque push sur `main`.

`base: './'` dans `vite.config.ts` garde des chemins relatifs, pour que le site marche aussi dans le sous-dossier `/anthony-macarez-portfolio/` de GitHub Pages.

## Structure

```
src/
  data/cv.ts      contenu
  App.tsx         page principale
  PrintCv.tsx     CV au format A4
  scenes/         section « Code, terrain, manette » (terminal, terrain de handball)
  Icon.tsx        icônes SVG
  styles.css      styles, responsive et impression
public/
  photo.jpg, favicon.svg
```
