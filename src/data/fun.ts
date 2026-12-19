// Textes de la console et des easter eggs. Ce fichier est envoyé au navigateur avec les scripts qui l'utilisent.

export const terminal = {
  hello: 'Bienvenue. Tape « aide » pour commencer.',
  unknown: (cmd: string) => `Commande inconnue : « ${cmd} ». Tape « aide » pour la liste.`,
  // Description de chaque commande dans « aide », dans l'ordre d'affichage.
  help: {
    qui: 'qui je suis',
    projets: 'ce que j’ai livré',
    stack: 'mes outils',
    parcours: 'mes études et expériences',
    passions: 'hors boulot',
    recherche: 'ce que je cherche',
    contact: 'm’écrire',
    cv: 'mon CV en PDF',
    effacer: 'vider l’écran',
  },
  // Commandes proposées en boutons sous la console.
  chips: ['aide', 'qui', 'projets', 'stack', 'recherche', 'contact'],
  // Commandes cachées, absentes de « aide ».
  secrets: {
    sudo: 'Bien essayé. Ici, c’est l’arbitre qui décide.',
    hand: 'Ailier droit. Passe-moi la balle.',
    gojo: 'Extension du territoire…',
    eren: 'Tatakae. Tatakae.',
  } as Record<string, string>,
};

// Réponses aux raccourcis de la console du navigateur (F12…) : la troisième tentative passe.
export const consoleGuard = {
  refusals: [
    'Carton jaune : la console est interdite au public.',
    'Deux minutes d’exclusion. Insiste encore une fois, pour voir.',
    'Bon, tu es têtu. Refais le raccourci et entre, on recrute des gens comme toi.',
  ],
  banner: 'ACCÈS INTERDIT',
  message: 'Tu es dans les vestiaires. Pas besoin de fouiller, tout le code est public :\nhttps://github.com/Anth0nyyyyy/anthony-macarez-portfolio\nUne question ? antho.mcrz@gmail.com',
};

export const konami = 'Code Konami activé : +30 vies.';

// Répliques des easter eggs : [texte japonais, traduction].
type Line = readonly [string, string];

export const hollowPurple: { opening: Line; chant: Line[]; name: Line } = {
  opening: ['天上天下唯我独尊', 'Entre ciel et terre, je suis le seul digne d’honneur'],
  chant: [
    ['九綱', 'Neuf cordes'],
    ['偏光', 'Lumière polarisée'],
    ['烏と声明', 'Le corbeau et la déclaration'],
    ['表裏の間', 'Entre l’endroit et l’envers'],
  ],
  name: ['虚式「茈」', 'Technique du vide : Violet'],
};

export const erenTitan: { quote: Line } = {
  quote: ['戦わなければ勝てない', 'Si on ne se bat pas, on ne peut pas gagner.'],
};
