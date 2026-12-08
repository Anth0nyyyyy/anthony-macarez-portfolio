import { memo, useEffect, useRef, type CSSProperties } from 'react';
import cvSrc from '../data/cv.ts?raw';
import selfSrc from './CodeBg.tsx?raw';
import termSrc from '../sections/Terminal.tsx?raw';

// Fond « code source » : derrière la page défile le vrai code de ce site, sur trois colonnes.
// - Le code est à peine visible ; sous la souris, une lampe le révèle avec sa coloration syntaxique
//   (une deuxième copie colorée, masquée par un dégradé qui suit la souris : rien n'est redessiné en JS).
// - Au défilement, chaque colonne avance à sa propre vitesse (effet de profondeur), en boucle.
// - Une fois, au chargement, un commentaire se tape tout seul pour prévenir le visiteur.
// En mouvement réduit : pas de défilement des colonnes ni de frappe. Au doigt : pas de lampe.

const LINE = 20; // hauteur d'une ligne (px), même valeur que line-height dans base.css
const MIN_LINES = 70; // un bloc doit couvrir au moins un écran haut
const MAX_LINES = 160;
// Le commentaire tapé au chargement, sur deux lignes pour tenir dans une colonne.
const HELLO = ['// Ce fond, c’est le vrai code de ce site.', '// Passe la souris pour le lire.'];

// Chaque colonne : un fichier et sa vitesse au défilement (fraction du scroll de la page).
const COLUMNS = [
  { name: 'cv.ts', src: cvSrc, speed: 0.35, hello: false },
  { name: 'CodeBg.tsx', src: selfSrc, speed: 0.6, hello: false },
  // en haut à droite : la seule zone que le grand nom et la photo laissent libre
  { name: 'Terminal.tsx', src: termSrc, speed: 0.22, hello: true },
];

const TOKENS =
  /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|function|return|if|else|for|of|in|type|as|new|true|false|null|undefined|await|async|while|satisfies)\b|\b(\d+(?:\.\d+)?)\b|(<\/?[A-Za-z][\w.]*)|\b([A-Z]\w*)\b/g;
const KINDS = ['c', 's', 'k', 'n', 't', 'T'];

// Coloration minimale, ligne par ligne (commentaires, chaînes, mots-clés, nombres, balises, types).
function highlight(line: string) {
  const out: (string | JSX.Element)[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKENS)) {
    const at = m.index ?? 0;
    if (at > last) out.push(line.slice(last, at));
    const kind = KINDS[m.slice(1).findIndex((g) => g !== undefined)];
    out.push(
      <span key={at} className={kind}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

// Un bloc : les lignes du fichier (répétées si le fichier est court), numérotées comme dans l'éditeur.
function block(src: string) {
  // le téléphone et le permis ne sont montrés que sur le CV imprimé : masqués ici aussi
  const lines = src
    .replace(/((?:phone|license):\s*)'[^']*'/g, "$1'•••'")
    .replace(/\r/g, '')
    .split('\n')
    .slice(0, MAX_LINES);
  const rows: { n: number; text: string }[] = [];
  while (rows.length < MIN_LINES) lines.forEach((text, i) => rows.push({ n: i + 1, text }));
  return rows;
}

const Column = memo(function Column({ rows, hello }: { rows: { n: number; text: string }[]; hello: boolean }) {
  const lines = (copy: number) => (
    <>
      {hello &&
        HELLO.map((_, k) => (
          <div key={`${copy}-hello-${k}`} className="codebg__hello">
            <span className="ln">{k ? '' : '0'}</span>
            <span className="c codebg__typed" data-part={k} />
            {k === HELLO.length - 1 && <span className="codebg__caret" />}
          </div>
        ))}
      {rows.map((r, i) => (
        <div key={`${copy}-${i}`}>
          <span className="ln">{r.n}</span>
          {highlight(r.text)}
        </div>
      ))}
    </>
  );
  // deux copies du bloc : le défilement boucle sans couture
  return (
    <>
      {lines(0)}
      {lines(1)}
    </>
  );
});

export function CodeBg() {
  const ref = useRef<HTMLDivElement>(null);
  const blocks = useRef(COLUMNS.map((c) => block(c.src))).current;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cols = [...root.querySelectorAll<HTMLElement>('[data-col]')];

    // défilement : chaque colonne avance à sa vitesse, modulo la hauteur d'un bloc
    let raf = 0;
    const place = () => {
      raf = 0;
      for (const el of cols) {
        const i = Number(el.dataset.col);
        const h = (blocks[i].length + (COLUMNS[i].hello ? HELLO.length : 0)) * LINE;
        el.style.transform = `translate3d(0, ${-((window.scrollY * COLUMNS[i].speed) % h)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };
    if (!still) window.addEventListener('scroll', onScroll, { passive: true });

    // la lampe suit la souris (deux variables CSS, le masque fait le reste)
    const onMove = (e: PointerEvent) => {
      root.style.setProperty('--mx', `${e.clientX}px`);
      root.style.setProperty('--my', `${e.clientY}px`);
    };
    const onLeave = () => root.style.setProperty('--mx', '-999px');
    if (hover) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    // le commentaire se tape une fois, après l'ouverture du site
    const typed = [...root.querySelectorAll<HTMLElement>('.codebg__typed')];
    const total = HELLO.join('').length;
    // n caractères tapés au total, répartis ligne après ligne
    const show = (n: number) =>
      typed.forEach((el) => {
        const k = Number(el.dataset.part);
        const before = HELLO.slice(0, k).join('').length;
        el.textContent = HELLO[k].slice(0, Math.max(0, n - before));
      });
    const timers: number[] = [];
    if (still) show(total);
    else
      timers.push(
        window.setTimeout(() => {
          let n = 0;
          const tick = window.setInterval(() => {
            show(++n);
            if (n >= total) {
              window.clearInterval(tick);
              timers.push(window.setTimeout(() => root.classList.add('is-typed'), 2400));
            }
          }, 38);
          timers.push(tick);
        }, 2600),
      );

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
      timers.forEach((t) => (window.clearTimeout(t), window.clearInterval(t)));
    };
  }, [blocks]);

  // deux calques identiques : l'un éteint, l'autre coloré et visible seulement sous la lampe
  const layer = (lit: boolean) => (
    <div className={`codebg__layer${lit ? ' codebg__layer--lit' : ''}`}>
      {COLUMNS.map((c, i) => (
        <div key={c.name} className="codebg__col">
          <span className="codebg__file">{c.name}</span>
          <div className="codebg__code" data-col={i} style={{ '--i': i } as CSSProperties}>
            <Column rows={blocks[i]} hello={c.hello} />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={ref} className="codebg" aria-hidden="true">
      {layer(false)}
      {layer(true)}
    </div>
  );
}
