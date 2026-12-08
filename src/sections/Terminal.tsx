import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cv } from '../data/cv';
import { cvPdf, fullName } from '../lib/format';

// Terminal pour découvrir le profil en tapant des commandes. Les réponses viennent de data/cv.ts.

const link = (href: string, label: string) => (
  <a className="text-link" href={href} target="_blank" rel="noreferrer">
    {label}
  </a>
);

const lines = (items: ReactNode[]) => items.map((item, i) => <p key={i}>{item}</p>);

const commands: Record<string, { help: string; run: () => ReactNode }> = {
  qui: {
    help: 'qui je suis',
    run: () => lines([`${fullName}, ${cv.title.toLowerCase()} à ${cv.location}.`, cv.intro]),
  },
  projets: {
    help: 'ce que j’ai livré',
    run: () => lines(cv.experiences.flatMap((xp) => xp.projects.map((p) => `${p.name} (${xp.company}) : ${p.pitch}`))),
  },
  stack: {
    help: 'mes outils',
    run: () => lines(cv.skills.map((g) => `${g.label} : ${g.items.map((s) => s.name).join(', ')}`)),
  },
  parcours: {
    help: 'mes études et expériences',
    run: () =>
      lines([
        ...cv.experiences.map((xp) => `${xp.period} : ${xp.role}, ${xp.company}`),
        ...cv.education.map((e) => `${e.period} : ${e.title}, ${e.school}`),
      ]),
  },
  passions: {
    help: 'hors boulot',
    run: () => lines(cv.passions.map((p) => `${p.name} : ${p.text}`)),
  },
  recherche: {
    help: 'ce que je cherche',
    run: () => lines([cv.lookingFor]),
  },
  contact: {
    help: 'm’écrire',
    run: () => lines([link(`mailto:${cv.email}`, cv.email), link(cv.linkedin, 'LinkedIn'), link(cv.github, 'GitHub')]),
  },
  cv: {
    help: 'mon CV en PDF',
    run: () => lines([link(cvPdf, 'Ouvrir le CV')]),
  },
};

// commandes cachées, absentes de « aide »
const secrets: Record<string, string> = {
  sudo: 'Bien essayé. Ici, c’est l’arbitre qui décide.',
  hand: 'Ailier droit. Passe-moi la balle.',
  gojo: 'Extension du territoire…',
  eren: 'Tatakae. Tatakae.',
};

const help = () => (
  <ul className="term__help">
    {Object.entries(commands).map(([name, c]) => (
      <li key={name}>
        <b>{name}</b> {c.help}
      </li>
    ))}
    <li>
      <b>effacer</b> vider l’écran
    </li>
  </ul>
);

function answer(cmd: string): ReactNode {
  if (cmd === 'aide' || cmd === 'help') return help();
  if (Object.prototype.hasOwnProperty.call(commands, cmd)) return commands[cmd].run();
  if (Object.prototype.hasOwnProperty.call(secrets, cmd)) return <p>{secrets[cmd]}</p>;
  return <p>Commande inconnue : « {cmd} ». Tape « aide » pour la liste.</p>;
}

type Entry = { id: number; cmd: string; out: ReactNode };

export function Terminal() {
  const [log, setLog] = useState<Entry[]>([]);
  const [value, setValue] = useState('');
  const past = useRef<string[]>([]);
  const pos = useRef(0);
  const id = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // la dernière commande remonte en haut du cadre (sans faire défiler la page)
  useEffect(() => {
    const box = screen.current;
    const last = box?.querySelector<HTMLElement>('.term__entry:last-child');
    if (box) box.scrollTop = last ? last.offsetTop - 16 : 0;
  }, [log]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    past.current.push(cmd);
    pos.current = past.current.length;
    setValue('');
    if (cmd === 'effacer' || cmd === 'clear') return setLog([]);
    setLog((l) => [...l, { id: id.current++, cmd, out: answer(cmd) }]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(value);
  };

  // flèches haut et bas : revoir les commandes précédentes
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    pos.current = Math.max(0, Math.min(past.current.length, pos.current + (e.key === 'ArrowUp' ? -1 : 1)));
    setValue(past.current[pos.current] ?? '');
  };

  return (
    <section id="console" className="block container">
      <header className="block__head" data-reveal>
        <h2>Interroge-moi</h2>
        <p>Une petite console pour faire connaissance. Tape une commande, ou clique sur l’une d’elles.</p>
      </header>

      <div className="term" data-reveal>
        <div className="term__screen" ref={screen} onClick={() => !window.getSelection()?.toString() && input.current?.focus({ preventScroll: true })}>
          <p className="term__hello">Bienvenue. Tape « aide » pour commencer.</p>
          <div aria-live="polite">
            {log.map((e) => (
              <div key={e.id} className="term__entry">
                <p className="term__cmd">&gt; {e.cmd}</p>
                {e.out}
              </div>
            ))}
          </div>
          <form className="term__line" onSubmit={onSubmit}>
            <span aria-hidden="true">&gt;</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Commande"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </form>
        </div>
        <div className="term__chips">
          {['aide', 'qui', 'projets', 'stack', 'recherche', 'contact'].map((c) => (
            <button key={c} type="button" onClick={() => run(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
