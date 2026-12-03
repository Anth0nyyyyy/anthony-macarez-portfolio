import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cv } from '../data/cv';
import { idx } from '../useMotion';

// Terminal du cadre « Code ». À l'apparition, il rejoue le pipeline CI/CD du site du HC Mouscron
// (la commande se tape, chaque étape passe à « ok » : CSS .term__*), puis un curseur attend :
// on peut y taper help, cv, contact, projets, sudo hire anthony…
const STEPS = ['Installation des dépendances', 'Build React et TypeScript', 'Déploiement'];
const CV_PDF = './cv-anthony-macarez.pdf';

type Entry = { id: number; cmd: string; out: ReactNode };

const ext = { target: '_blank', rel: 'noreferrer' } as const;

const HELP: [string, string][] = [
  ['help', 'cette liste'],
  ['cv', 'télécharge mon CV en PDF'],
  ['contact', 'mail, LinkedIn, GitHub'],
  ['projets', 'descend jusqu’aux projets'],
  ['whoami', 'qui suis-je'],
  ['clear', 'vide le terminal'],
];
// Pour la complétion avec Tab (sudo hire anthony n'est pas listé dans help : à découvrir).
const COMMANDS = [...HELP.map(([c]) => c), 'ls', 'sudo hire anthony'];

function download() {
  const a = document.createElement('a');
  a.href = CV_PDF;
  a.download = 'CV Anthony Macarez.pdf';
  document.body.append(a);
  a.click();
  a.remove();
}

// Réponse à une commande ; null pour « clear ».
function run(raw: string): ReactNode | null {
  const line = raw.trim().replace(/\s+/g, ' ');
  const cmd = line.toLowerCase();
  if (!cmd) return '';

  switch (cmd) {
    case 'help':
      return (
        <>
          {HELP.map(([c, d]) => (
            <span key={c} className="term__row">
              <b>{c}</b>
              <span>{d}</span>
            </span>
          ))}
          <span className="term__dim">Et peut-être une commande cachée, pour les recruteurs pressés.</span>
        </>
      );
    case 'cv':
      download();
      return 'Téléchargement de cv-anthony-macarez.pdf… ok';
    case 'contact':
      return (
        <>
          <span className="term__row">
            <b>mail</b>
            <a href={`mailto:${cv.email}`}>{cv.email}</a>
          </span>
          <span className="term__row">
            <b>linkedin</b>
            <a href={cv.linkedin} {...ext}>anthony-macarez</a>
          </span>
          <span className="term__row">
            <b>github</b>
            <a href={cv.github} {...ext}>{cv.github.replace('https://github.com/', '')}</a>
          </span>
        </>
      );
    case 'projets':
    case 'projects':
    case 'cd projets':
      document.getElementById('projets')?.scrollIntoView({ behavior: 'smooth' });
      return 'cd ~/projets… quatre projets, tous en production.';
    case 'whoami':
      return `${cv.firstName.toLowerCase()} : ${cv.title.toLowerCase()}, ailier droit le week-end.`;
    case 'ls':
      return 'cv.pdf  projets/  contact.txt  jeu-roblox/  ballon-de-hand';
    case 'clear':
      return null;
    case 'git push origin main':
    case 'git push':
      return 'Everything up-to-date. Le site est déjà en ligne.';
    case 'sudo hire anthony':
      return (
        <>
          <span>[sudo] mot de passe pour recruteur : ********</span>
          <span>Vérification des compétences… ok</span>
          <span>Vérification de l’esprit d’équipe… ok (11 saisons de handball)</span>
          <span>Vérification de la machine à café… introuvable, on fera avec.</span>
          <span className="term__win">
            Accès accordé. Il ne reste qu’à <a href={`mailto:${cv.email}?subject=On%20t%E2%80%99embauche`}>lui écrire</a>.
          </span>
        </>
      );
    case 'hire anthony':
      return 'Permission refusée. Essaie avec sudo.';
    case 'rm -rf /':
    case 'sudo rm -rf /':
      return 'Bien essayé. Ce site est en lecture seule.';
    case 'exit':
      return 'Pas si vite : il reste help à découvrir.';
  }
  if (cmd.startsWith('sudo ')) return `Pas dans le fichier sudoers. Seul « sudo hire anthony » est autorisé ici.`;
  return (
    <>
      commande introuvable : {line.split(' ')[0]}. Tape <b>help</b>.
    </>
  );
}

export function Terminal() {
  const [log, setLog] = useState<Entry[]>([]);
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  // Historique des commandes tapées (flèches haut et bas) ; pos === history.length : ligne vide.
  const history = useRef<string[]>([]);
  const pos = useRef(0);

  // Toujours voir la dernière ligne.
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [log]);

  // « Rejouer » relance l'animation du git push : on repart d'un terminal vide.
  useEffect(() => {
    const frame = rootRef.current?.closest('.world__frame');
    if (!frame) return;
    const reset = () => {
      setLog([]);
      setValue('');
    };
    frame.addEventListener('replay', reset);
    return () => frame.removeEventListener('replay', reset);
  }, []);

  const submit = () => {
    const cmd = value;
    setValue('');
    if (cmd.trim()) history.current.push(cmd.trim());
    pos.current = history.current.length;
    const out = run(cmd);
    if (out === null) setLog([]);
    else setLog((l) => [...l.slice(-30), { id: nextId.current++, cmd, out }]);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const h = history.current;
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      pos.current = Math.max(0, pos.current - 1);
      setValue(h[pos.current]);
    } else if (e.key === 'ArrowDown' && h.length) {
      e.preventDefault();
      pos.current = Math.min(h.length, pos.current + 1);
      setValue(h[pos.current] ?? '');
    } else if (e.key === 'Tab' && value.trim()) {
      const start = value.trimStart().toLowerCase();
      const match = COMMANDS.filter((c) => c.startsWith(start));
      if (match.length === 1) {
        e.preventDefault();
        setValue(match[0]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLog([]);
    }
  };

  return (
    <div ref={rootRef} className="term" onClick={() => window.getSelection()?.isCollapsed !== false && inputRef.current?.focus({ preventScroll: true })}>
      <p className="term__bar">~/site-hc-mouscron</p>
      <div ref={bodyRef} className="term__body">
        <p className="sr-only">
          Terminal : un git push sur main déclenche le build puis le déploiement automatique du site du HC Mouscron.
          Tu peux ensuite y taper des commandes, help pour la liste.
        </p>
        <div className="term__intro" aria-hidden="true">
          <p>
            <span className="term__prompt">$</span> <span className="term__cmd">git push origin main</span>
          </p>
          {STEPS.map((s, i) => (
            <p key={s} className="term__step" style={idx(i)}>
              <span>{s}</span>
              <span className="term__ok">ok</span>
            </p>
          ))}
          <p className="term__done">Site du HC Mouscron en ligne.</p>
          {log.length === 0 && <p className="term__hint">Tape help, ou essaie sudo hire anthony.</p>}
        </div>

        <div aria-live="polite">
          {log.map((e) => (
            <div key={e.id} className="term__entry">
              <p>
                <span className="term__prompt">$</span> {e.cmd}
              </p>
              {e.out !== '' && <p className="term__out">{e.out}</p>}
            </div>
          ))}
        </div>

        <label className={`term__input${focused ? ' is-focused' : ''}`}>
          <span className="term__prompt" aria-hidden="true">$</span>
          <span className="sr-only">Commande</span>
          <span className="term__typed" aria-hidden="true">
            {value}
            <span className="term__cursor" />
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            maxLength={60}
          />
        </label>
      </div>
    </div>
  );
}
