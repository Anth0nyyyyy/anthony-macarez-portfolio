# Portfolio — Anthony Macarez

Mon site perso : https://anth0nyyyyy.github.io/anthony-macarez-portfolio/

Une seule page avec mes projets, mon parcours et un CV imprimable. Fait avec Astro et TypeScript, sans framework côté navigateur : les pages sont générées en HTML au build, et seules les parties qui bougent envoient un peu de JavaScript.

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # vérifie les types (astro check), puis sortie dans dist/
npm run preview  # sert dist/ pour tester le build
```

## Contenu

Tous les textes sont dans `src/data/`, jamais dans les composants :

- `cv.ts` : expériences, compétences, formation, liens. Le site, le CV imprimé et la console lisent les mêmes données.
- `site.ts` : titres et introductions des sections, navigation.
- `fun.ts` : console, easter eggs, blagues.

Le bouton « Télécharger le CV » lance l'impression : une feuille de style `@media print` cache le site et affiche une version A4 du CV (`src/components/PrintCv.astro`), qu'on peut enregistrer en PDF.

## CI / déploiement

- `.github/workflows/ci.yml` : build (`astro check` + `astro build`) à chaque push sur `main` et à chaque pull request.
- `.github/workflows/deploy.yml` : déploiement sur GitHub Pages à chaque push sur `main`.

`astro.config.mjs` : le site est servi à la racine du domaine, et `build.format: 'file'` produit `mentions-legales.html` plutôt que `mentions-legales/index.html`.

## Structure

```
astro.config.mjs    configuration d'Astro
src/
  pages/            une page par fichier : index, mentions-legales, confidentialite
  layouts/Base.astro  <head> commun, polices, classe .motion posée avant l'affichage
  data/             tout le contenu : cv.ts (CV), site.ts (textes de la page), fun.ts (console, easter eggs)
  sections/         une section de la page par fichier : Nav, Hero, Projects, Parcours, Passions, Terminal, Contact
  components/       briques .astro : Icon, PrintCv (CV A4, QR code calculé au build), Intro, easter eggs…
  scripts/          code qui tourne dans le navigateur : fond étoilé, balayage du nom, console, easter eggs, apparitions
  lib/              logique sans affichage : timeline du parcours, réponses de la console, nom complet, captures…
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
