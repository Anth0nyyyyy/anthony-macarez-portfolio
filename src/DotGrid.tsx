import { useEffect, useRef } from 'react';

// Fond : champ de points en quinconce, fixe derrière la page.
// Sous la souris, les points proches prennent la couleur ocre et grossissent un peu ;
// le halo suit la souris avec un léger retard puis s'éteint quand elle quitte la page.
// Rien ne tourne en boucle : on ne redessine que pendant que le halo bouge.

const GAP = 28; // écart horizontal entre deux points (px)
const ROW = GAP * 0.866; // écart vertical : rangées en quinconce (triangles équilatéraux)
const SIZE = 1; // rayon d'un point (px)
const COLOR = 'rgba(238, 232, 224, 0.11)'; // --text, très atténué
const ACCENT = '217, 165, 72'; // --accent-rgb
const RADIUS = 210; // portée du halo (px)
const GROW = 1.1; // rayon ajouté au centre du halo (px)
const FOLLOW = 0.16; // part de l'écart rattrapée à chaque image

export function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = window.matchMedia('(pointer: fine)').matches;

    let w = 0;
    let h = 0;
    let tx = -999;
    let ty = -999;
    let x = tx;
    let y = ty;
    let on = 0; // intensité visée du halo (0 ou 1)
    let k = 0; // intensité affichée
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = COLOR;
      ctx.beginPath();
      const lit: [number, number, number][] = [];
      for (let r = 0, py = ROW / 2; py < h + ROW; r++, py += ROW) {
        for (let px = r % 2 ? GAP / 2 : 0; px < w + GAP; px += GAP) {
          const d = k > 0.01 ? Math.hypot(px - x, py - y) : RADIUS;
          if (d < RADIUS) {
            lit.push([px, py, (1 - d / RADIUS) ** 2 * k]);
            continue;
          }
          ctx.moveTo(px + SIZE, py);
          ctx.arc(px, py, SIZE, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      // Points du halo : du blanc atténué vers l'ocre, selon la distance à la souris.
      for (const [px, py, f] of lit) {
        ctx.fillStyle = f > 0.02 ? `rgba(${ACCENT}, ${(0.11 + f * 0.75).toFixed(3)})` : COLOR;
        ctx.beginPath();
        ctx.arc(px, py, SIZE + f * GROW, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const frame = () => {
      const e = still ? 1 : FOLLOW;
      x += (tx - x) * e;
      y += (ty - y) * e;
      k += (on - k) * (still ? 1 : 0.08);
      draw();
      const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 || Math.abs(on - k) > 0.005;
      raf = moving ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      // le halo naît sous la souris au lieu de traverser l'écran
      if (k < 0.01) {
        x = tx;
        y = ty;
      }
      on = 1;
      kick();
    };
    const onLeave = () => {
      on = 0;
      kick();
    };

    resize();
    window.addEventListener('resize', resize);
    if (mouse) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}
