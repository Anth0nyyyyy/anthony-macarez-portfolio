import { useEffect, useLayoutEffect, useState } from 'react';

// Ouverture : un trait rouge traverse l'écran, puis la page s'ouvre en deux.
// Une fois par visite (sessionStorage), jamais avec « réduire les animations ». Un clic l'écourte.
// Pendant le trait, .intro-hold met en pause les animations du hero pour qu'elles jouent à l'ouverture.
const KEY = 'intro-vue';
const LINE_MS = 750;
const OPEN_MS = 800;

type Phase = 'line' | 'open' | 'off';

function firstPhase(): Phase {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
  try {
    return sessionStorage.getItem(KEY) ? 'off' : 'line';
  } catch {
    return 'off';
  }
}

export function Intro() {
  const [phase, setPhase] = useState<Phase>(firstPhase);

  useLayoutEffect(() => {
    if (phase !== 'line') return;
    const root = document.documentElement;
    root.classList.add('intro-hold');
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* navigation privée stricte : l'intro rejouera, ce n'est pas grave */
    }
    const t = window.setTimeout(() => setPhase('open'), LINE_MS);
    return () => {
      window.clearTimeout(t);
      root.classList.remove('intro-hold');
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'open') return;
    const t = window.setTimeout(() => setPhase('off'), OPEN_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'off') return null;

  return (
    <div className="intro" data-phase={phase} aria-hidden="true" onClick={() => setPhase('open')}>
      <span className="intro__half intro__half--top" />
      <span className="intro__half intro__half--bottom" />
      <span className="intro__line" />
    </div>
  );
}
