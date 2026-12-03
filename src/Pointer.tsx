import { useEffect, useRef } from 'react';

// Curseur rond rouge qui suit la souris avec un léger retard et grossit sur ce qui se clique,
// plus un projecteur rouge sur les cartes : leur bord s'allume là où passe la souris,
// et des boutons « magnétiques » qui se décalent un peu vers la souris.
// Seulement avec une souris ; le curseur reste natif si « réduire les animations » est activé.
const HOVERABLE = 'a, button, .is-throwable';
const ON_RED = '.btn--primary'; // sur fond rouge, l'anneau passe en crème pour rester visible
const SPOT = '.world__frame, .client';
// Suivi du curseur par un ressort : il rattrape la souris et dépasse à peine quand elle s'arrête.
const STIFFNESS = 520;
const DAMPING = 38; // amortissement ≈ 0,83 du critique : un soupçon de rebond
const MAGNET = '.btn';
const PULL = 0.1; // le bouton suit 10 % de l'écart entre la souris et son centre…
const PULL_MAX = 4; // …sans jamais bouger de plus de 4 px

export function Pointer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cur = ref.current;
    if (!cur || !window.matchMedia('(pointer: fine)').matches) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    let tx = -100;
    let ty = -100;
    let x = tx;
    let y = ty;
    let vx = 0;
    let vy = 0;
    let last = 0;
    let raf = 0;
    let lit: HTMLElement | null = null;
    let pulled: HTMLElement | null = null;

    const release = () => {
      pulled?.style.removeProperty('translate');
      pulled = null;
    };

    const follow = (now: number) => {
      const dt = Math.min((now - (last || now - 16)) / 1000, 1 / 30);
      last = now;
      vx += (STIFFNESS * (tx - x) - DAMPING * vx) * dt;
      vy += (STIFFNESS * (ty - y) - DAMPING * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      cur.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 || Math.abs(vx) + Math.abs(vy) > 5;
      if (!moving) last = 0;
      raf = moving ? requestAnimationFrame(follow) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target instanceof Element ? e.target : null;

      // Projecteur : position de la souris dans la carte survolée.
      const card = target?.closest<HTMLElement>(SPOT) ?? null;
      if (lit && lit !== card) lit.classList.remove('is-lit');
      lit = card;
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx', `${e.clientX - r.left}px`);
        card.style.setProperty('--sy', `${e.clientY - r.top}px`);
        card.classList.add('is-lit');
      }

      if (still) return;

      // Bouton magnétique : il glisse vers la souris, puis revient en place quand elle sort.
      const btn = target?.closest<HTMLElement>(MAGNET) ?? null;
      if (pulled && pulled !== btn) release();
      if (btn) {
        const r = btn.getBoundingClientRect();
        const clamp = (v: number) => Math.max(-PULL_MAX, Math.min(PULL_MAX, v));
        const dx = clamp((e.clientX - r.left - r.width / 2) * PULL);
        const dy = clamp((e.clientY - r.top - r.height / 2) * PULL);
        btn.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
        pulled = btn;
      }

      tx = e.clientX;
      ty = e.clientY;
      // Le curseur réapparaît sous la souris au lieu de traverser l'écran depuis sa dernière place.
      if (!cur.classList.contains('is-on')) {
        x = tx;
        y = ty;
        vx = vy = 0;
      }
      cur.classList.add('is-on');
      cur.classList.toggle('is-big', !!target?.closest(HOVERABLE));
      cur.classList.toggle('is-light', !!target?.closest(ON_RED));
      if (!raf) raf = requestAnimationFrame(follow);
    };
    const onLeave = () => {
      cur.classList.remove('is-on');
      lit?.classList.remove('is-lit');
      lit = null;
      release();
    };
    const onDown = () => cur.classList.add('is-down');
    const onUp = () => cur.classList.remove('is-down');

    if (!still) root.classList.add('has-cur');
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    root.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      release();
      root.classList.remove('has-cur');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <div ref={ref} className="cur" aria-hidden="true" />;
}
