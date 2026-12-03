import { useEffect, useRef } from 'react';

// Fond : grille de points qui ondule lentement, glisse un peu au défilement
// et s'allume en rouge autour de la souris.
// Avec « réduire les animations », la grille est dessinée une fois, immobile.
const GAP = 34; // écart entre les points (px)
const RADIUS = 200; // rayon d'influence de la souris (px)
const PARALLAX = 0.35; // la grille défile à 35 % de la page
const INK = '238, 232, 224'; // --text
const RED = '224, 38, 28'; // --red

export function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let mx = -9e3;
    let my = -9e3;
    let t = 0;
    let raf = 0;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const off = still ? 0 : (window.scrollY * PARALLAX) % GAP;
      for (let y = -GAP; y <= h + GAP; y += GAP) {
        const py = y - off;
        for (let x = 0; x <= w + GAP; x += GAP) {
          const wave = Math.sin(x * 0.02 + py * 0.015 + t) * 0.5 + 0.5;
          let r = 0.9 + wave * 0.5;
          let a = 0.1 + wave * 0.1;
          const d = Math.hypot(x - mx, py - my);
          const near = d < RADIUS;
          if (near) {
            const k = 1 - d / RADIUS;
            r += k * 2.2;
            a += k * 0.7;
          }
          ctx.fillStyle = `rgba(${near ? RED : INK}, ${a})`;
          ctx.beginPath();
          ctx.arc(x, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = () => {
      t += 0.012;
      draw();
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      if (still) draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return; // au doigt, pas de halo qui reste collé
      mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => {
      mx = my = -9e3;
    };
    // Onglet caché : on arrête la boucle.
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      document.addEventListener('visibilitychange', onVisibility);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}
