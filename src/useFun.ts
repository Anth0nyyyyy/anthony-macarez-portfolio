import { useEffect, useRef } from 'react';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hero : le mot PORTFOLIO glisse un peu moins vite que la page quand on défile.
// La valeur passe par une variable CSS (--scroll) posée sur .hero ; le CSS fait le reste.
export function useHeroFx() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero || still()) return;
    let raf = 0;

    const frame = () => {
      raf = 0;
      const s = Math.min(window.scrollY, hero.offsetHeight);
      hero.style.setProperty('--scroll', `${s.toFixed(1)}px`);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    kick();
    window.addEventListener('scroll', kick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
    };
  }, []);
}

// Code Konami : ↑ ↑ ↓ ↓ ← → ← → B A.
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

export function useKonami(onWin: () => void) {
  const cb = useRef(onWin);
  cb.current = onWin;

  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      pos = k === KONAMI[pos] ? pos + 1 : k === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        cb.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
