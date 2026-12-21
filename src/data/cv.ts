// Données partagées par le site et le CV imprimé : expériences, compétences, formation, liens.

export type Experience = {
  role: string;
  company: string;
  url: string; // site de l'organisation, lié depuis la section Projets
  context: string;
  period: string;
  // shot : nom de la capture dans src/assets/projets/ (sans extension) ; voir le README de ce dossier.
  // pitch : ce que le projet apporte au client ; points : ce que j'ai fait, avec des chiffres.
  // context : précision affichée après le nom sur le CV imprimé (ex. « traiteur · site Odoo »).
  // details : points en plus, affichés seulement sur le site (le CV imprimé doit tenir sur une page).
  projects: { name: string; context?: string; pitch: string; shot?: string; points: string[]; details?: string[] }[];
  stack: string[];
};

export type SkillGroup = { label: string; items: { name: string; highlight?: boolean }[] };

export const cv = {
  firstName: 'Anthony',
  lastName: 'Macarez',
  title: 'Développeur Full Stack',
  // Ce que je cherche, en une ligne : badge sous le titre (site et CV imprimé).
  seeking: 'Recherche un job étudiant ou un emploi',
  location: 'Mouscron, Belgique',
  email: 'antho.mcrz@gmail.com',
  // Téléphone et permis : affichés seulement sur le CV imprimé.
  phone: '+33 7 68 31 07 14',
  license: 'Permis B',
  github: 'https://github.com/ANTH0NYYYYY',
  linkedin: 'https://www.linkedin.com/in/anthony-macarez/',
  // URL d'un site en production à mettre en avant (bouton dans le hero). Vide = pas de bouton.
  liveSite: '', // ex. 'https://www.hcmouscron.be'
  // Adresse du portfolio : cible du QR code du CV imprimé tant que liveSite est vide.
  portfolio: 'https://anth0nyyyyy.github.io/anthony-macarez-portfolio/',

  // Technos sous le QR code du CV imprimé : celles du portfolio.
  qrStack: ['Astro', 'TypeScript'],

  // Ligne de technos sous le titre du CV imprimé ; les taglineAccent premières sont en couleur.
  tagline: ['C#', 'EF Core', 'HTML', 'CSS', 'JS', 'React', 'Angular'],
  taglineAccent: 2,

  intro:
    'Je code des sites et des applications qui tournent en production : quatre projets livrés, ' +
    'en stage chez Wappli et pour mon club de handball.',

  // Colonne de droite du hero.
  now: [
    { label: 'Stage', text: 'Chez Wappli jusqu’en décembre 2026.' },
    { label: 'Études', text: 'Bachelier en informatique à la HELHa, diplôme en janvier 2027.' },
    { label: 'Jeu vidéo', text: 'Un jeu de gestion-survie sous Unity (C#), et Nine Light, un tower defense, avec des amis sous Godot.' },
    { label: 'Handball', text: 'Ailier droit au HC Mouscron : 11 saisons en compétition, et ça continue.' },
  ],

  // Profil du CV imprimé.
  about:
    'À l’aise en C# / EF Core comme en React / TypeScript, du modèle de données au déploiement.',

  lookingFor:
    'Une équipe bienveillante, qui privilégie l’entraide et la qualité.',

  contactLine: 'Ou juste une question : écris-moi directement, je réponds vite.',

  // Noms transformés en liens partout où ils apparaissent dans les textes des projets.
  links: {
    'Maximilien Tahon': 'https://www.linkedin.com/in/maximilien-tahon/',
    'Frédéric Pluquet': 'https://www.fpluquet.be/',
  } as Record<string, string>,

  experiences: [
    {
      role: 'Développeur web et applicatif',
      company: 'HC Mouscron',
      url: 'https://www.hcmouscron.be',
      context: 'Bénévole',
      period: 'Depuis 06/2025',
      projects: [
        {
          name: 'Site officiel du club',
          pitch: 'La vitrine du HC Mouscron, qui donne aussi une vraie place à ses sponsors.',
          shot: 'site-club',
          points: [
            'Migré le site de React vers Astro + TypeScript, en composants réutilisables.',
            'Pipeline CI/CD GitHub Actions : build et déploiement automatiques.',
          ],
          details: [
            'Conçu et développé la première version de A à Z en React + TypeScript, responsive mobile-first.',
            'Mis en place l’hébergement ; évolutions livrées en continu.',
          ],
        },
        {
          name: 'Application de gestion de caisse',
          pitch: 'La caisse des afterworks et des événements du club.',
          shot: 'caisse',
          points: [
            'Modules ventes, stocks et comptes utilisateurs en React / TypeScript.',
          ],
          details: ['Interface utilisable sans formation par des bénévoles, en plein rush au comptoir.'],
        },
      ],
      stack: ['Astro', 'React', 'TypeScript', 'Git', 'GitHub Actions'],
    },
    {
      role: 'Stagiaire développeur',
      company: 'Wappli',
      url: 'https://www.wappli.be',
      context: 'Stage',
      period: '09/2026 – 12/2026',
      projects: [
        {
          name: 'Moresto O’buro',
          context: 'traiteur · site Odoo',
          pitch: 'Le site de commande qui permet au groupe Moresto de développer sa livraison en France et en Belgique.',
          shot: 'traiteur',
          points: [
            'Module Odoo sur mesure : gestion des plats et des choix de menus.',
            'Deux parcours de vente : professionnels (B2B) et particuliers.',
          ],
          details: ['Adapté Odoo aux besoins du client, puis livré le site en production.', 'Seul sur le projet : lancé le 29 septembre, en production depuis le 23 novembre, en 8 semaines.'],
        },
        {
          name: 'ClapOnline',
          context: 'imprimerie · application métier',
          pitch:
            'La nouvelle version de l’application d’impression de PDF de Corelap : plus attractive, pour toucher d’autres clients que les établissements scolaires de la région mouscronnoise.',
          shot: 'imprimerie',
          points: [
            'Gestion des tarifs et de l’historique en C# / EF Core, sur un framework existant.',
            'Analyse et documentation du modèle de données pour la reprise du projet.',
          ],
          details: [
            'Développé l’application en deux semaines, avec mon collègue Maximilien Tahon : comptes, tarifs avec indexation des prix. Livrée et mise en production chez le client.','Conçu le module de statistiques, la partie la plus poussée de l’application, sur environ 60 commandes par jour.'],
        },
      ],
      stack: ['C#', 'EF Core', 'Odoo', 'HTML', 'CSS', 'JS'],
    },
  ] satisfies Experience[],

  // highlight : ce que j'utilise au quotidien (mis en avant sur le site et le CV).
  skills: [
    {
      label: 'Front-end',
      items: [
        { name: 'HTML5', highlight: true },
        { name: 'CSS3', highlight: true },
        { name: 'JavaScript', highlight: true },
        { name: 'React', highlight: true },
        { name: 'Angular', highlight: true },
        { name: 'TypeScript', highlight: true },
        { name: 'Astro', highlight: true },
        { name: 'Responsive', highlight: true },
      ],
    },
    {
      label: 'Back-end & données',
      items: [
        { name: 'C#', highlight: true },
        { name: 'EF Core', highlight: true },
        { name: 'Odoo', highlight: true },
        { name: 'SQL / MySQL' },
        { name: 'Java' },
      ],
    },
    {
      label: 'DevOps & outils',
      items: [{ name: 'Conception CI/CD', highlight: true }, { name: 'Git', highlight: true }, { name: 'GitHub Actions', highlight: true }, { name: 'Docker', highlight: true }],
    },
    {
      label: 'Conception',
      items: [{ name: 'Analyse des besoins' }, { name: 'Modélisation de données' }, { name: 'UML' }],
    },
  ] satisfies SkillGroup[],

  education: [
    {
      title: 'Bachelier en technologie de l’informatique',
      school: 'HELHa, Tournai',
      detail: 'Développement, bases de données',
      period: '2023 – 2027',
      // note : phrase affichée seulement sur le site, sous la formation.
      note: 'Mon prof Frédéric Pluquet a été une grande source d’inspiration et d’admiration pour moi.',
    },
    {
      title: 'CESS, transition technique informatique',
      school: 'Institut Saint-Charles, Luingne',
      detail: '',
      period: '2023',
    },
  ],

  languages: [
    // short et bar : libellé court et longueur de la barre sur le CV imprimé.
    { name: 'Français', level: 'langue maternelle', short: 'natif', bar: 1 },
    { name: 'Anglais', level: 'niveau B2', short: 'B2', bar: 0.72 },
  ],

  // Section « Hors boulot » du site (pas sur le CV imprimé). id : choisit le dessin CSS.
  passions: [
    { id: 'hand', name: 'Handball', text: 'Ailier droit au HC Mouscron : 11 saisons en compétition, et ça continue.' },
    { id: 'jeu', name: 'Création de jeux', text: 'Un jeu de gestion-survie sous Unity, en C#. Et Nine Light, un tower defense autour de la lumière, avec des amis sous Godot.' },
    { id: 'css', name: 'Styles CSS', text: 'J’aime fignoler une interface et inventer des effets, comme ceux de ce site.' },
    { id: 'anime', name: 'Animes', text: 'SNK et JJK dans mes préférés, Eren en tête. Deux indices : tape « gojo » ou « eren ».' },
  ],

  interests: [
    { name: 'Handball', detail: '11 ans en compétition au HC Mouscron' },
    { name: 'Jeu vidéo', detail: 'jeu de gestion-survie en cours sous Unity (C#)' },
    // wide : prend toute la largeur sur le CV imprimé ; lead : mis en gras en tête du détail.
    { name: 'Jeu vidéo en équipe', lead: 'Nine Light', detail: ', un tower defense autour de la lumière, développé avec des amis sous Godot (GDScript)', wide: true },
  ] as { name: string; detail: string; lead?: string; wide?: boolean }[],
};
