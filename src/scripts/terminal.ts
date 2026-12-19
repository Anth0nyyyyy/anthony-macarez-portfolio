// Affichage de la console : saisie, historique, et rendu des réponses calculées par lib/terminal.ts.
import { answer, type Answer, type Line } from '../lib/terminal';

const renderLines = (lines: Line[]) => {
  const out = document.createDocumentFragment();
  for (const line of lines) {
    const p = document.createElement('p');
    if (typeof line === 'string') p.textContent = line;
    else {
      const a = document.createElement('a');
      a.className = 'text-link';
      a.href = line.href;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.textContent = line.label;
      p.append(a);
    }
    out.append(p);
  }
  return out;
};

const renderHelp = (items: [string, string][]) => {
  const ul = document.createElement('ul');
  ul.className = 'term__help';
  for (const [name, text] of items) {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = name;
    li.append(b, ` ${text}`);
    ul.append(li);
  }
  return ul;
};

const render = (a: Exclude<Answer, { kind: 'clear' }>) => (a.kind === 'help' ? renderHelp(a.items) : renderLines(a.lines));

export function initTerminal(root: HTMLElement) {
  const screen = root.querySelector<HTMLElement>('.term__screen')!;
  const log = root.querySelector<HTMLElement>('[data-log]')!;
  const form = root.querySelector<HTMLFormElement>('.term__line')!;
  const input = form.querySelector('input')!;
  const past: string[] = [];
  let pos = 0;

  // la dernière commande remonte en haut du cadre (sans faire défiler la page)
  const scroll = () => {
    const last = log.lastElementChild as HTMLElement | null;
    screen.scrollTop = last ? last.offsetTop - 16 : 0;
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    past.push(cmd);
    pos = past.length;
    input.value = '';
    const res = answer(cmd);
    if (res.kind === 'clear') log.replaceChildren();
    else {
      const entry = document.createElement('div');
      entry.className = 'term__entry';
      const prompt = document.createElement('p');
      prompt.className = 'term__cmd';
      prompt.textContent = `> ${cmd}`;
      entry.append(prompt, render(res));
      log.append(entry);
    }
    scroll();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
  });

  // flèches haut et bas : revoir les commandes précédentes
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    pos = Math.max(0, Math.min(past.length, pos + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = past[pos] ?? '';
  });

  screen.addEventListener('click', () => {
    if (!window.getSelection()?.toString()) input.focus({ preventScroll: true });
  });

  for (const chip of root.querySelectorAll<HTMLButtonElement>('[data-cmd]')) {
    chip.addEventListener('click', () => run(chip.dataset.cmd ?? ''));
  }
}
