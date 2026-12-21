// Textes de la page (titres et introductions des sections, navigation).
// Le contenu du CV (expériences, compétences…) est dans cv.ts ; la console et les easter eggs dans fun.ts.
// Les petits libellés d'interface (boutons, textes pour lecteurs d'écran) restent dans les composants.

export const site = {
  title: 'Anthony Macarez — Développeur Full Stack',
  description:
    "Portfolio d'Anthony Macarez, développeur full stack : quatre projets livrés en production, Astro, React, Angular, C#. Handballeur et développeur de jeux.",
  ogDescription: 'C# · EF Core · React · Angular · Mise en production',

  // Liens de la barre de navigation : id de la section visée et libellé.
  nav: [
    { id: 'projets', label: 'Projets' },
    { id: 'parcours', label: 'Parcours' },
    { id: 'passions', label: 'Passions' },
    { id: 'console', label: 'Console' },
    { id: 'contact', label: 'Contact' },
  ],

  projects: {
    title: 'Quatre projets, tous en production',
    intro: 'Deux pour le HC Mouscron, où je suis développeur bénévole, deux pendant mon stage chez Wappli.',
  },
  parcours: {
    title: 'Parcours et compétences',
    skillsNote: 'En blanc, ce que j’utilise tous les jours.',
  },
  passions: {
    title: 'Hors boulot',
    intro: 'Ce qui m’occupe quand je ne code pas pour un client. Les dessins sont faits à la main, en code : survole-les.',
  },
  console: {
    title: 'Interroge-moi',
    intro: 'Une petite console pour faire connaissance. Tape une commande, ou clique sur l’une d’elles.',
  },
  contact: {
    // Une ligne par morceau du grand titre ; un « ? » qu'on peut lancer à la souris suit la dernière.
    title: ['Un job étudiant,', 'un emploi,', 'un projet'],
    lookingForTitle: 'Ce que je cherche',
  },
};
