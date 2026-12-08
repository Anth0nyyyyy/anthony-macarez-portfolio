import { useEffect, useRef } from 'react';

// Fond « espace » : un ciel d'étoiles fixe derrière la page.
// - Trois plans d'étoiles : les plus proches bougent un peu plus au défilement et avec la souris (profondeur).
// - Les étoiles scintillent doucement, chacune à son rythme.
// - Sous la souris, les étoiles proches se relient en constellation, en traits ocre très fins.
// - De temps en temps, une étoile filante traverse le ciel.
// - Deux nébuleuses très pâles (ocre et bleu nuit) sont peintes en CSS, une seule fois (.space dans base.css).
// En mouvement réduit : étoiles fixes, sans scintillement ni étoile filante ; la constellation reste au survol.

const DENSITY = 3000; // une étoile pour ~3000 px² d'écran
const LAYERS = [
  { depth: 0.04, size: 0.6, alpha: 0.35 }, // lointaines
  { depth: 0.1, size: 0.9, alpha: 0.55 },
  { depth: 0.2, size: 1.6, alpha: 0.9 }, // proches
];
const STAR = '238, 232, 224'; // --text
const ACCENT = '217, 165, 72'; // --accent
const REACH = 150; // rayon de la constellation autour de la souris (px)
const LINKS = 2; // chaque étoile se relie à ses 2 voisines les plus proches
const TAU = Math.PI * 2;

type Star = { x: number; y: number; layer: number; phase: number; speed: number };
type Shooting = { x: number; y: number; vx: number; vy: number; age: number; life: number };

export function SpaceBg() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let stars: Star[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round((w * h) / DENSITY) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        layer: Math.random() < 0.55 ? 0 : Math.random() < 0.7 ? 1 : 2,
        phase: Math.random() * TAU,
        speed: 0.6 + Math.random() * 1.6,
      }));
    };
    resize();

    let mx = -1e4;
    let my = -1e4;
    let shooting: Shooting | null = null;
    let nextShot = 4 + Math.random() * 6;

    // position d'une étoile à l'écran : décalée par le défilement (en boucle) et par la souris
    const place = (s: Star) => {
      const d = LAYERS[s.layer].depth;
      const px = mx > -1e3 ? (mx - w / 2) * d * 0.08 : 0;
      const py = mx > -1e3 ? (my - h / 2) * d * 0.08 : 0;
      const y = (((s.y - window.scrollY * d - py) % h) + h) % h;
      return { x: s.x - px, y };
    };

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      const near: { x: number; y: number; d: number }[] = [];

      for (const s of stars) {
        const L = LAYERS[s.layer];
        const p = place(s);
        const tw = still ? 1 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        const d = Math.hypot(p.x - mx, p.y - my);
        const lit = d < REACH ? 1 - d / REACH : 0;
        ctx.fillStyle = lit ? `rgba(${ACCENT}, ${Math.min(1, L.alpha * tw + lit * 0.6)})` : `rgba(${STAR}, ${L.alpha * tw})`;
        const r = L.size + lit * 0.8;
        ctx.fillRect(p.x - r / 2, p.y - r / 2, r, r);
        if (lit && s.layer > 0) near.push({ x: p.x, y: p.y, d });
      }

      // constellation : chaque étoile proche de la souris se relie à ses voisines
      if (near.length > 1) {
        ctx.lineWidth = 0.6;
        const seen = new Set<string>();
        near.forEach((a, i) => {
          near
            .map((b, j) => ({ j, dist: Math.hypot(a.x - b.x, a.y - b.y) }))
            .filter((o) => o.j !== i)
            .sort((u, v) => u.dist - v.dist)
            .slice(0, LINKS)
            .forEach(({ j }) => {
              const key = i < j ? `${i}-${j}` : `${j}-${i}`;
              if (seen.has(key)) return;
              seen.add(key);
              const b = near[j];
              const fade = 1 - Math.max(a.d, b.d) / REACH;
              ctx.strokeStyle = `rgba(${ACCENT}, ${fade * 0.45})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            });
        });
      }

      // étoile filante, de temps en temps
      if (still) return;
      if (!shooting && t >= nextShot) {
        const a = Math.PI * (0.12 + Math.random() * 0.14); // vers le bas, en diagonale
        const dir = Math.random() < 0.5 ? 1 : -1;
        const v = 700 + Math.random() * 400;
        shooting = { x: dir > 0 ? Math.random() * w * 0.5 : w * (0.5 + Math.random() * 0.5), y: Math.random() * h * 0.4, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v, age: 0, life: 0.9 };
        nextShot = t + 9 + Math.random() * 12;
      }
      if (shooting) {
        const s = shooting;
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const a = Math.sin(Math.PI * Math.min(1, s.age / s.life));
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.12, s.y - s.vy * 0.12);
        g.addColorStop(0, `rgba(${STAR}, ${a * 0.9})`);
        g.addColorStop(1, `rgba(${STAR}, 0)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.12, s.y - s.vy * 0.12);
        ctx.stroke();
        if (s.age >= s.life) shooting = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (still) draw(0, 0);
    };
    const onLeave = () => {
      mx = my = -1e4;
      if (still) draw(0, 0);
    };
    const onResize = () => {
      resize();
      draw(0, 0);
    };
    const onScroll = () => {
      if (still) draw(0, 0);
    };
    const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hover) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });

    let raf = 0;
    if (still) draw(0, 0);
    else {
      let start = 0;
      let last = 0;
      const frame = (now: number) => {
        if (!start) start = last = now;
        draw((now - start) / 1000, Math.min(0.05, (now - last) / 1000));
        last = now;
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="space" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
