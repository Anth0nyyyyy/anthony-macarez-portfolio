// Logique de la console : transforme une commande tapée en réponse, sans toucher à la page.
// L'affichage est dans scripts/terminal.ts ; les textes dans data/cv.ts et data/fun.ts.
import { cv } from '../data/cv';
import { terminal } from '../data/fun';
import { cvPdf, fullName } from './format';

export type Line = string | { href: string; label: string };

export type Answer =
  | { kind: 'lines'; lines: Line[] }
  | { kind: 'help'; items: [name: string, text: string][] }
  | { kind: 'clear' };

const commands: Record<string, () => Line[]> = {
  qui: () => [`${fullName}, ${cv.title.toLowerCase()} à ${cv.location}.`, cv.intro],
  projets: () => cv.experiences.flatMap((xp) => xp.projects.map((p) => `${p.name} (${xp.company}) : ${p.pitch}`)),
  stack: () => cv.skills.map((g) => `${g.label} : ${g.items.map((s) => s.name).join(', ')}`),
  parcours: () => [
    ...cv.experiences.map((xp) => `${xp.period} : ${xp.role}, ${xp.company}`),
    ...cv.education.map((e) => `${e.period} : ${e.title}, ${e.school}`),
  ],
  passions: () => cv.passions.map((p) => `${p.name} : ${p.text}`),
  recherche: () => [cv.lookingFor],
  contact: () => [
    { href: `mailto:${cv.email}`, label: cv.email },
    { href: cv.linkedin, label: 'LinkedIn' },
    { href: cv.github, label: 'GitHub' },
  ],
  cv: () => [{ href: cvPdf, label: 'Ouvrir le CV' }],
};

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

// cmd : déjà nettoyée (sans espaces autour, en minuscules) et non vide.
export function answer(cmd: string): Answer {
  if (cmd === 'effacer' || cmd === 'clear') return { kind: 'clear' };
  if (cmd === 'aide' || cmd === 'help') return { kind: 'help', items: Object.entries(terminal.help) };
  if (has(commands, cmd)) return { kind: 'lines', lines: commands[cmd]() };
  if (has(terminal.secrets, cmd)) return { kind: 'lines', lines: [terminal.secrets[cmd]] };
  return { kind: 'lines', lines: [terminal.unknown(cmd)] };
}
