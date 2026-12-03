// Données partagées par le site et le CV imprimé : expériences, compétences, formation, liens.

export type Experience = {
  role: string;
  company: string;
  context: string;
  period: string;
  // shot : nom de la capture dans src/assets/projets/ (sans extension) ; voir le README de ce dossier.
  // pitch : ce que le projet apporte au client ; points : ce que j'ai fait, avec des chiffres.
  projects: { name: string; pitch: string; shot?: string; points: string[] }[];
  stack: string[];
};

export type SkillGroup = { label: string; items: { name: string; highlight?: boolean }[] };

// Une étape de la route « jeu vidéo » : la première est celle en cours.
export type Step = { when: string; title: string; detail: string };

export const cv = {
  firstName: 'Anthony',
  lastName: 'Macarez',
  title: 'Développeur web et applicatif',
  location: 'Mouscron, Belgique',
  email: 'antho.mcrz@gmail.com',
  // Permis : affiché seulement sur le CV imprimé.
  license: 'Permis B',
  github: 'https://github.com/ANTH0NYYYYY',
  linkedin: 'https://www.linkedin.com/in/anthony-macarez-7bb3363b9/',
  // URL d'un site en production à mettre en avant (bouton dans le hero). Vide = pas de bouton.
  liveSite: '', // ex. 'https://www.hcmouscron.be'
  // Adresse du portfolio : cible du QR code du CV imprimé tant que liveSite est vide.
  portfolio: 'https://anth0nyyyyy.github.io/anthony-macarez-portfolio/',

  // Ligne de technos sous le titre du CV imprimé ; la dernière est en rouge.
  tagline: ['HTML', 'CSS', 'JS', 'C#', 'React', 'Angular', 'Mise en prod'],

  intro:
    'Je code des sites et des applications qui tournent en production : quatre projets livrés, ' +
    'en stage chez Wappli et pour mon club de handball.',

  // Colonne de droite du hero.
  now: [
    'En stage chez Wappli jusqu’en décembre 2026.',
    'En bachelier d’informatique à la HELHa, diplôme en janvier 2027.',
    'En train de développer un jeu sur Roblox.',
    'Toujours en compétition avec le HC Mouscron.',
  ],

  // Profil du CV imprimé.
  about:
    'Jeune développeur avec déjà quatre projets livrés en production, chez Wappli et pour le HC Mouscron. ' +
    'À l’aise en front comme en back, je conçois aussi la mise en production (CI/CD, hébergement).',

  lookingFor:
    'Une équipe bienveillante qui prend le temps de bien faire : entraide, revues de code et qualité plutôt que précipitation.',

  contactLine: 'Ou juste une question : écris-moi directement, je réponds vite.',

  // Section « Code, terrain, manette » : une phrase d'accroche, puis trois faits.
  worlds: {
    code: {
      lead: 'Chaque push sur main met le site du HC Mouscron en ligne. J’ai monté ce pipeline de bout en bout, du build à l’hébergement.',
      facts: [
        'Installation, build React et TypeScript, déploiement : tout s’enchaîne sans intervention.',
        'Un build qui casse ne part pas en ligne : le site reste sur la dernière version qui marche.',
        'Ce portfolio tourne pareil : vérifications puis mise en ligne sur GitHub Pages à chaque push.',
      ],
    },
    terrain: {
      lead: 'Ailier droit, 11 saisons en compétition au HC Mouscron, le club dont je code aussi le site et la caisse.',
      facts: [
        '11 saisons dans le même club : quand je m’engage, c’est sur la durée.',
        'À l’aile, on touche peu de ballons : il faut être prêt au bon moment et ne pas rater l’occasion.',
        'Ce que j’en garde au travail : jouer pour l’équipe, écouter les retours, rester calme quand ça presse.',
      ],
    },
    game: {
      lead: 'Le jeu vidéo, c’est mon projet au long cours. En ce moment, je développe un jeu sur Roblox, en Luau.',
      facts: [
        'Un jeu incrémental sur les dinosaures : on les entraîne, on les fait courir, on les capture, et leur enclos rapporte même hors ligne.',
        'Construit comme une vraie application : le serveur fait foi contre la triche, les sauvegardes sont protégées, la logique est testée.',
        'Une monétisation honnête : payer peut faire gagner du temps, jamais acheter la victoire.',
      ],
    },
  },

  gameRoad: [
    { when: 'Maintenant', title: 'Mon jeu Roblox', detail: 'Je le développe en Luau, dans Roblox Studio.' },
    { when: 'Janvier 2027', title: 'Fin du bachelier', detail: 'Dernière ligne droite à la HELHa.' },
    { when: 'Ensuite', title: 'Un gros jeu sur Unity', detail: 'En C#, le langage de mon stage chez Wappli.' },
  ] satisfies Step[],

  experiences: [
    {
      role: 'Stagiaire développeur',
      company: 'Wappli',
      context: 'Stage',
      period: '09/2026 – 12/2026',
      projects: [
        {
          name: 'O’buro, groupe Moresto',
          pitch: 'Le site de commande qui permet au groupe Moresto de développer sa livraison en France et en Belgique.',
          shot: 'traiteur',
          points: [
            'Seul sur le projet : lancé le 29 septembre, en production depuis le 23 novembre, en 8 semaines.',
            'Développé sur Odoo la boutique, les fiches produits, la commande et le paiement en ligne, avec deux parcours : professionnels (B2B) et particuliers.',
          ],
        },
        {
          name: 'Clap-online 2.0, Corelap',
          pitch:
            'La nouvelle version de l’application d’impression de PDF de Corelap : plus attractive, pour toucher d’autres clients que les établissements scolaires de la région mouscronnoise.',
          shot: 'imprimerie',
          points: [
            'Conçu le module de statistiques, la partie la plus poussée de l’application, sur environ 60 commandes par jour.',
            'Développé la gestion des tarifs et leur historique, avec un système d’indexation qui fait gagner du temps à l’administrateur quand les prix changent.',
          ],
        },
      ],
      stack: ['C#', 'Entity Framework', 'Odoo', 'HTML', 'CSS', 'JavaScript'],
    },
    {
      role: 'Développeur web et applicatif',
      company: 'HC Mouscron',
      context: 'Bénévole',
      period: 'Depuis 06/2025',
      projects: [
        {
          name: 'Site officiel du club',
          pitch: 'La vitrine du HC Mouscron, qui donne aussi une vraie place à ses sponsors.',
          shot: 'site-club',
          points: [
            'Conçu et développé le site de A à Z en React et TypeScript : architecture en composants, responsive mobile-first.',
            'Monté le pipeline CI/CD et l’hébergement : chaque push sur main met le site en ligne, sans intervention.',
          ],
        },
        {
          name: 'Application de gestion de caisse',
          pitch: 'La caisse des afterworks et des événements du club.',
          shot: 'caisse',
          points: [
            'Développé les modules ventes, stocks et comptes utilisateurs.',
            'Interface utilisable sans formation par les bénévoles, en plein rush au comptoir.',
          ],
        },
      ],
      stack: ['React', 'TypeScript', 'Git', 'CI/CD', 'Hébergement'],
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
        { name: 'TypeScript' },
      ],
    },
    {
      label: 'Back-end et données',
      items: [
        { name: 'C#', highlight: true },
        { name: 'Entity Framework', highlight: true },
        { name: 'Odoo' },
        { name: 'SQL / MySQL' },
        { name: 'Java' },
      ],
    },
    {
      label: 'DevOps et outils',
      items: [{ name: 'Conception CI/CD', highlight: true }, { name: 'Git' }, { name: 'GitHub Actions' }, { name: 'Docker' }],
    },
    {
      label: 'Jeu vidéo',
      items: [{ name: 'Luau' }, { name: 'Roblox Studio' }],
    },
  ] satisfies SkillGroup[],

  education: [
    {
      title: 'Bachelier en technologie de l’informatique',
      school: 'HELHa, Tournai',
      detail: 'Développement, bases de données',
      period: '2023 – 2027',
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

  interests: [
    { name: 'Handball', detail: 'ailier droit, 11 saisons en compétition au HC Mouscron' },
    { name: 'Jeu vidéo', detail: 'un jeu Roblox en cours (Luau), puis un projet plus ambitieux sur Unity après le bachelier' },
  ],
};
