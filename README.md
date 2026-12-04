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
index.html          page HTML (point d'entrée de Vite)
src/
  main.tsx          démarrage de React, polices et styles
  App.tsx           assemble les sections
  data/cv.ts        contenu (textes, liens, compétences)
  sections/         une section de la page par fichier : Nav, Hero, Projects, Parcours, Contact
  components/       briques réutilisables : Icon, Timeline, PrintCv (CV A4), Intro, DotGrid…
  hooks/            comportements : useMotion (apparitions), useKonami, usePrintTitle
  lib/format.ts     petites fonctions partagées (nom complet, listes, lien du PDF)
  styles/
    index.css       importe les autres feuilles dans le bon ordre
    tokens.css      variables (couleurs, polices, courbes)
    base.css        reset, mise en page commune
    components.css  boutons, intro, toast, aperçu des projets
    nav.css, hero.css, projects.css, parcours.css, contact.css
    print.css       CV imprimé (A4)
public/
  photo.jpg, favicon.svg, cv-anthony-macarez.pdf
```

Chaque feuille de style garde ses propres règles responsive et ses animations, à côté des règles qu'elles modifient.
