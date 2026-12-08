import { useEffect, useRef, type CSSProperties } from 'react';

// Fond « cristaux » : des cellules irrégulières, comme une roche fendue, fixes derrière la page.
// - Les cellules sont générées au chargement (diagramme de Voronoï sur une grille décalée au hasard),
//   dessinées une seule fois.
// - Sous la souris, les fissures rougeoient en ocre le long d'une traînée qui s'éteint doucement.
//   On ne redessine que la zone touchée par la traînée, et seulement pendant qu'elle vit.
// - Quelques braises ocre montent lentement (CSS, voir .embers dans base.css).
// En mouvement réduit ou au doigt : cellules fixes, sans traînée ni braises.

const CELL = 84; // taille moyenne d'une cellule (px)
const BG = [14, 12, 11]; // --black
const DARK = [17, 14, 13]; // cellule la plus sombre
const LIGHT = [31, 26, 22]; // cellule la plus claire
const EDGE = 'rgba(238, 232, 224, 0.075)'; // fissures au repos (--text atténué)
const CRACK = 'rgba(240, 190, 105, 0.95)'; // fissures qui rougeoient (ocre vif)
const GLOW = 'rgba(217, 165, 72, 0.9)'; // halo des fissures (--accent)
const TRAIL = 42; // rayon de la traînée de fissures (px)
const FADE = 0.09; // vitesse d'extinction de la traînée (par image)
const IDLE = 900; // ms sans mouvement avant d'arrêter de dessiner
const EMBERS = 8;

type Pt = [number, number];

// Garde la partie du polygone du côté de `s` par rapport à la médiatrice de [s, n].
function clip(poly: Pt[], s: Pt, n: Pt): Pt[] {
  const mx = (s[0] + n[0]) / 2;
  const my = (s[1] + n[1]) / 2;
  const dx = n[0] - s[0];
  const dy = n[1] - s[1];
  const side = (p: Pt) => (p[0] - mx) * dx + (p[1] - my) * dy; // <= 0 : côté de s
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa <= 0) out.push(a);
    if (sa <= 0 !== sb <= 0) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function cells(w: number, h: number): Pt[][] {
  const cols = Math.ceil(w / CELL) + 3;
  const rows = Math.ceil(h / CELL) + 3;
  const seed: Pt[][] = [];
  for (let i = 0; i < cols; i++) {
    seed.push([]);
    for (let j = 0; j < rows; j++) seed[i].push([(i - 1 + 0.12 + Math.random() * 0.76) * CELL, (j - 1 + 0.12 + Math.random() * 0.76) * CELL]);
  }
  const polys: Pt[][] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const s = seed[i][j];
      let poly: Pt[] = [
        [s[0] - CELL * 2, s[1] - CELL * 2],
        [s[0] + CELL * 2, s[1] - CELL * 2],
        [s[0] + CELL * 2, s[1] + CELL * 2],
        [s[0] - CELL * 2, s[1] + CELL * 2],
      ];
      for (let a = i - 2; a <= i + 2; a++) {
        for (let b = j - 2; b <= j + 2; b++) {
          if ((a === i && b === j) || a < 0 || b < 0 || a >= cols || b >= rows) continue;
          poly = clip(poly, s, seed[a][b]);
        }
      }
      if (poly.length > 2) polys.push(poly);
    }
  }
  return polys;
}

const mix = (t: number) => `rgb(${DARK.map((d, i) => Math.round(d + (LIGHT[i] - d) * t)).join(',')})`;

function trace(ctx: CanvasRenderingContext2D, poly: Pt[]) {
  ctx.beginPath();
  poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

export function CrystalBg() {
  const baseRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const base = baseRef.current;
    const fx = fxRef.current;
    const bctx = base?.getContext('2d');
    const fctx = fx?.getContext('2d');
    if (!base || !fx || !bctx || !fctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Calques hors écran : fissures ocre, masque de la traînée.
    const cracks = document.createElement('canvas');
    const trail = document.createElement('canvas');
    const crctx = cracks.getContext('2d')!;
    const trctx = trail.getContext('2d')!;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let fxDpr = 1; // la traînée est floue de toute façon : pas besoin de la haute définition
    let x = -999;
    let y = -999;
    let px: number | null = null;
    let py = 0;
    let lastMove = 0;
    let raf = 0;
    // Zone touchée par la traînée depuis qu'elle s'est rallumée (en px CSS) : seule partie redessinée.
    let box: [number, number, number, number] | null = null;

    const paint = () => {
      const polys = cells(w, h);
      base.width = Math.round(w * dpr);
      base.height = Math.round(h * dpr);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const c of [fx, cracks, trail]) {
        c.width = Math.round(w * fxDpr);
        c.height = Math.round(h * fxDpr);
      }
      for (const c of [fctx, crctx, trctx]) c.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
      box = null;

      // Cellules : chacune sa teinte, avec une face plus claire d'un côté (effet taillé).
      bctx.fillStyle = `rgb(${BG.join(',')})`;
      bctx.fillRect(0, 0, w, h);
      for (const poly of polys) {
        const t = Math.random();
        const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
        const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
        const a = Math.random() * Math.PI * 2;
        const g = bctx.createLinearGradient(cx - Math.cos(a) * CELL * 0.6, cy - Math.sin(a) * CELL * 0.6, cx + Math.cos(a) * CELL * 0.6, cy + Math.sin(a) * CELL * 0.6);
        g.addColorStop(0, mix(Math.min(1, t + 0.35)));
        g.addColorStop(1, mix(t * 0.6));
        bctx.fillStyle = g;
        trace(bctx, poly);
        bctx.fill();
      }
      bctx.strokeStyle = EDGE;
      bctx.lineWidth = 1;
      for (const poly of polys) {
        trace(bctx, poly);
        bctx.stroke();
      }
      // Lueur ocre en haut, bas de page plus sombre : la lumière vient d'en haut.
      const top = bctx.createRadialGradient(w / 2, h * 0.28, 0, w / 2, h * 0.28, Math.max(w, h) * 0.6);
      top.addColorStop(0, 'rgba(217, 165, 72, 0.07)');
      top.addColorStop(1, 'rgba(217, 165, 72, 0)');
      bctx.fillStyle = top;
      bctx.fillRect(0, 0, w, h);
      const fall = bctx.createLinearGradient(0, 0, 0, h);
      fall.addColorStop(0, 'rgba(14, 12, 11, 0.1)');
      fall.addColorStop(1, 'rgba(14, 12, 11, 0.6)');
      bctx.fillStyle = fall;
      bctx.fillRect(0, 0, w, h);

      // Fissures ocre, avec un halo.
      crctx.strokeStyle = CRACK;
      crctx.lineWidth = 1.2;
      crctx.shadowColor = GLOW;
      crctx.shadowBlur = 7;
      for (const poly of polys) {
        trace(crctx, poly);
        crctx.stroke();
      }
    };

    const resize = () => {
      // Sur mobile, la barre d'adresse change la hauteur au défilement : on ne regénère que si c'est utile.
      if (window.innerWidth === w && window.innerHeight <= h) return;
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fxDpr = Math.min(dpr, 1);
      paint();
    };

    const stamp = (cx: number, cy: number) => {
      const g = trctx.createRadialGradient(cx, cy, 0, cx, cy, TRAIL);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      trctx.fillStyle = g;
      trctx.fillRect(cx - TRAIL, cy - TRAIL, TRAIL * 2, TRAIL * 2);
      const b: [number, number, number, number] = [cx - TRAIL - 8, cy - TRAIL - 8, cx + TRAIL + 8, cy + TRAIL + 8];
      box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b;
    };

    const frame = (now: number) => {
      raf = 0;
      // Nouvelles braises le long du trajet de la souris.
      if (px !== null && now - lastMove < 80) {
        const steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 6));
        for (let i = 1; i <= steps; i++) stamp(px + ((x - px) * i) / steps, py + ((y - py) * i) / steps);
      }
      if (px !== null) {
        px = x;
        py = y;
      }
      if (!box) return;
      const [x0, y0, x1, y1] = box;
      const bw = x1 - x0;
      const bh = y1 - y0;

      // La traînée s'éteint petit à petit (seulement dans sa zone).
      trctx.globalCompositeOperation = 'destination-out';
      trctx.fillStyle = `rgba(0,0,0,${FADE})`;
      trctx.fillRect(x0, y0, bw, bh);
      trctx.globalCompositeOperation = 'source-over';

      // Fissures ocre visibles seulement là où passe la traînée.
      const s = fxDpr;
      fctx.save();
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.beginPath();
      fctx.rect(x0 * s, y0 * s, bw * s, bh * s);
      fctx.clip();
      fctx.globalCompositeOperation = 'copy';
      fctx.drawImage(cracks, 0, 0);
      fctx.globalCompositeOperation = 'destination-in';
      fctx.drawImage(trail, 0, 0);
      fctx.restore();

      if (now - lastMove < IDLE) raf = requestAnimationFrame(frame);
      else {
        // tout est éteint : on nettoie et on arrête de dessiner
        trctx.clearRect(0, 0, w, h);
        fctx.clearRect(0, 0, w, h);
        box = null;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (px === null) {
        px = x;
        py = y;
      }
      lastMove = performance.now();
      kick();
    };
    const onLeave = () => {
      px = null;
    };

    resize();
    window.addEventListener('resize', resize);
    const live = mouse && !still;
    if (live) {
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

  return (
    <div className="crystals" aria-hidden="true">
      <canvas ref={baseRef} />
      <canvas ref={fxRef} />
      <div className="embers">
        {Array.from({ length: EMBERS }, (_, i) => (
          // réparties sur la largeur, chacune sa durée, son départ et sa taille
          <i
            key={i}
            style={
              {
                '--x': `${(i * 12.3 + 5) % 100}%`,
                '--d': `${13 + ((i * 5) % 8)}s`,
                '--t': `${-((i * 3.7) % 17)}s`,
                '--s': `${[3, 2, 3, 2, 4][i % 5]}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
