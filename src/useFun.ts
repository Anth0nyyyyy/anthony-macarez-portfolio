import { useEffect, useRef } from 'react';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hero : profondeur au défilement (le mot PORTFOLIO et la photo glissent moins vite que le texte)
// et photo qui s'incline doucement vers la souris. Les valeurs passent par des variables CSS
// (--scroll, --sp, --rx, --ry) posées sur .hero ; le CSS fait le reste.
export function useHeroFx() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero || still()) return;
    const tilt = window.matchMedia('(pointer: fine)').matches;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;

    const frame = () => {
      const h = hero.offsetHeight || 1;
      const s = Math.min(window.scrollY, h);
      hero.style.setProperty('--scroll', `${s.toFixed(1)}px`);
      hero.style.setProperty('--sp', (s / h).toFixed(3));
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      hero.style.setProperty('--ry', `${(x * 4).toFixed(2)}deg`);
      hero.style.setProperty('--rx', `${(-y * 3).toFixed(2)}deg`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (!tilt || e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      kick();
    };
    const onLeave = () => {
      tx = ty = 0;
      kick();
    };

    kick();
    window.addEventListener('scroll', kick, { passive: true });
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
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

// Relance depuis le début toutes les animations CSS d'un bloc : .is-replay les retire le temps
// d'un recalcul de style, puis le navigateur les recrée. (getAnimations ne suffit pas :
// une animation terminée n'y figure plus.)
export function replay(el: HTMLElement | null) {
  if (!el || still()) return;
  el.classList.add('is-replay');
  void el.offsetWidth;
  el.classList.remove('is-replay');
}
