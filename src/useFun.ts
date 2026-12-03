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

// Univers : le Y se trace au rythme du défilement, et s'efface si on remonte.
// p va de 0 (le haut de la rangée entre par le bas de l'écran) à 1 (la rangée est bien montée).
// La tige occupe le début de la course, le nœud éclot à la jonction, puis les deux branches.
// Valeurs lissées pour que le tracé glisse au lieu de suivre la molette par à-coups.
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

export function useScrollDraw() {
  useEffect(() => {
    const row = document.querySelector<HTMLElement>('.worlds__row');
    const host = document.querySelector<HTMLElement>('.worlds');
    if (!row || !host || still()) return;

    let p = 0;
    let target = 0;
    let raf = 0;

    const measure = () => {
      const r = row.getBoundingClientRect();
      const vh = window.innerHeight;
      target = clamp01((vh * 0.8 - r.top) / (r.height * 0.75));
    };
    const frame = () => {
      p += (target - p) * 0.16;
      if (Math.abs(target - p) < 0.001) p = target;
      host.style.setProperty('--y-stem', clamp01(p / 0.42).toFixed(4));
      host.style.setProperty('--y-node', clamp01((p - 0.38) / 0.1).toFixed(4));
      host.style.setProperty('--y-arms', clamp01((p - 0.46) / 0.54).toFixed(4));
      raf = p === target ? 0 : requestAnimationFrame(frame);
    };
    const onScroll = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(frame);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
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
// L'événement « replay » prévient la scène (le terminal se vide, par exemple).
export function replay(el: HTMLElement | null) {
  if (!el) return;
  el.dispatchEvent(new Event('replay'));
  if (still()) return;
  el.classList.add('is-replay');
  void el.offsetWidth;
  el.classList.remove('is-replay');
}
