import { useEffect, useRef, useState } from 'react';

// Easter egg SNK : l'éclair de la transformation d'Eren, entièrement dessiné en code.
// Déclencheur : taper « eren ». Échap ou un clic l'interrompt.
// Déroulé : le ciel s'assombrit, la réplique, des éclairs crépitent dans les nuages,
// puis un éclair doré frappe le sol : flash, étincelles, onde de choc, et le ciel se dégage.

const WORD = 'eren';

// Moments clés, en secondes
const QUOTE = 0.4; // « Si on ne se bat pas… »
const RUMBLE = 1.5; // le ciel crépite, l'écran tremble
const STRIKE = 2.4; // l'éclair
const FADE = 3.6; // tout se dissipe
const END = 4.4;

const GOLD = '255, 214, 110';
const FIRE = '255, 150, 60';
const HOT = '255, 250, 230';
const JP = "'Yu Mincho', 'Hiragino Mincho ProN', 'Noto Serif JP', serif";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (p: number) => 1 - (1 - p) ** 3;

type Pt = { x: number; y: number };
type Spark = Pt & { vx: number; vy: number; age: number; life: number };

// Éclair : une ligne brisée du haut de l'écran jusqu'à y1, avec quelques branches.
function bolt(x0: number, x1: number, y1: number): Pt[][] {
  const main: Pt[] = [{ x: x0, y: -20 }];
  const steps = 16;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    main.push({ x: x0 + (x1 - x0) * t + (i < steps ? (Math.random() - 0.5) * 70 : 0), y: -20 + (y1 + 20) * t });
  }
  const paths = [main];
  for (let b = 0; b < 4; b++) {
    const from = main[3 + Math.floor(Math.random() * 10)];
    const dir = Math.random() < 0.5 ? -1 : 1;
    const br: Pt[] = [from];
    for (let i = 1; i <= 5; i++) br.push({ x: from.x + dir * i * (12 + Math.random() * 18), y: from.y + i * (16 + Math.random() * 14) });
    paths.push(br);
  }
  return paths;
}

export function ErenTitan() {
  const [run, setRun] = useState(0); // 0 : rien à l'écran
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let typed = '';
    const onKey = (e: KeyboardEvent) => {
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      // un éclair en cours n'est pas relancé
      if (typed === WORD) setRun((r) => r || Date.now());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!run || !cv || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = w / 2;
    const gy = h * 0.8; // le sol, là où frappe l'éclair
    const textY = h * 0.19;
    const base = Math.min(w * 0.07, 56);

    const sparks: Spark[] = [];
    let paths: Pt[][] = [];
    let nextBolt = 0;
    let blasted = false;
    let flick = 0; // éclairs dans les nuages, avant la frappe
    let skyPaths: Pt[][] = [];

    const update = (t: number, dt: number) => {
      if (t >= RUMBLE && t < STRIKE - 0.15 && Math.random() < dt * 5) {
        flick = 1;
        const x = Math.random() * w;
        skyPaths = bolt(x, x + (Math.random() - 0.5) * 80, h * (0.15 + Math.random() * 0.15));
      }
      flick = Math.max(0, flick - dt * 6);
      if (!blasted && t >= STRIKE) {
        blasted = true;
        for (let i = 0; i < 120; i++) {
          const a = -Math.PI * Math.random();
          const v = 300 + Math.random() * 700;
          sparks.push({ x: cx, y: gy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.5 + Math.random() * 0.8 });
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        s.vy += 900 * dt; // les étincelles retombent
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.age >= s.life) sparks.splice(i, 1);
      }
    };

    const stroke = (list: Pt[][], layers: readonly (readonly [number, string, number])[]) => {
      for (const [width, color, blur] of layers) {
        ctx.strokeStyle = color;
        ctx.shadowColor = `rgb(${GOLD})`;
        ctx.shadowBlur = blur;
        list.forEach((path, i) => {
          ctx.lineWidth = i ? width * 0.45 : width;
          ctx.beginPath();
          path.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.stroke();
        });
      }
      ctx.shadowBlur = 0;
    };

    const draw = (t: number, dt: number) => {
      if (dt) update(t, dt);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);

      // le ciel s'assombrit, puis se dégage à la fin
      const out = 1 - span(t, FADE, END);
      ctx.fillStyle = `rgba(6, 5, 4, ${0.88 * span(t, 0, 0.5) * out})`;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      let shake = 0;
      if (t >= RUMBLE && t < STRIKE) shake = 5 * span(t, RUMBLE, STRIKE);
      if (t >= STRIKE) shake = 24 * (1 - span(t, STRIKE, STRIKE + 1.1));
      if (still) shake = 0;
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.globalCompositeOperation = 'lighter';

      // éclairs dans les nuages avant la frappe
      if (flick > 0) {
        ctx.fillStyle = `rgba(${GOLD}, ${flick * 0.07})`;
        ctx.fillRect(-30, -30, w + 60, h + 60);
        stroke(skyPaths, [[1.6, `rgba(${HOT}, ${flick * 0.7})`, 12]]);
      }

      // lueur du sol après l'impact
      if (t >= STRIKE) {
        const a = (1 - span(t, STRIKE, END)) * 0.8;
        const g = ctx.createRadialGradient(cx, gy, 0, cx, gy, w * 0.35);
        g.addColorStop(0, `rgba(${FIRE}, ${a})`);
        g.addColorStop(1, `rgba(${FIRE}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // l'éclair : il scintille quelques fois, redessiné à chaque fois
      if (t >= STRIKE - 0.08 && t < STRIKE + 0.6) {
        if (t >= nextBolt) {
          paths = bolt(cx + (Math.random() - 0.5) * w * 0.2, cx, gy);
          nextBolt = t + 0.07;
        }
        const a = 1 - span(t, STRIKE + 0.2, STRIKE + 0.6);
        stroke(paths, [
          [18, `rgba(${FIRE}, ${a * 0.35})`, 40],
          [7, `rgba(${GOLD}, ${a * 0.7})`, 20],
          [2.5, `rgba(${HOT}, ${a})`, 6],
        ]);
      }

      // onde de choc au sol
      if (t >= STRIKE && t < STRIKE + 1) {
        const p = span(t, STRIKE, STRIKE + 1);
        const r = w * 0.6 * easeOut(p);
        ctx.strokeStyle = `rgba(${GOLD}, ${(1 - p) * 0.5})`;
        ctx.lineWidth = 1.5 + 6 * (1 - p);
        ctx.beginPath();
        ctx.ellipse(cx, gy, r, r * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // étincelles
      for (const s of sparks) {
        ctx.strokeStyle = `rgba(${FIRE}, ${1 - s.age / s.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.025, s.y - s.vy * 0.025);
        ctx.stroke();
      }

      // flash de l'impact
      const flash = t >= STRIKE ? 0.75 * (1 - span(t, STRIKE, STRIKE + 0.35)) : 0;
      if (flash > 0 && !still) {
        ctx.fillStyle = `rgba(255, 240, 200, ${flash})`;
        ctx.fillRect(-30, -30, w + 60, h + 60);
      }
      ctx.restore();

      // la réplique, jusqu'à la frappe
      ctx.globalCompositeOperation = 'source-over';
      const a = Math.min(span(t, QUOTE, QUOTE + 0.25), 1 - span(t, STRIKE - 0.4, STRIKE - 0.1));
      if (a > 0) {
        const rise = (1 - easeOut(span(t, QUOTE, QUOTE + 0.5))) * 12;
        const size = base * 0.8;
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        ctx.font = `600 ${size}px ${JP}`;
        ctx.fillStyle = '#f6f1e8';
        ctx.shadowColor = `rgba(${GOLD}, .85)`;
        ctx.shadowBlur = 20;
        ctx.fillText('戦わなければ勝てない', cx, textY + rise);
        ctx.shadowBlur = 0;
        ctx.font = `500 ${Math.max(14, size * 0.3)}px 'Instrument Sans Variable', sans-serif`;
        ctx.fillStyle = 'rgba(238, 232, 224, .8)';
        ctx.fillText('Si on ne se bat pas, on ne peut pas gagner.', cx, textY + size * 0.62 + rise);
        ctx.globalAlpha = 1;
      }
    };

    const stop = () => setRun(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', stop);
    const cleanup = () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', stop);
    };

    // « réduire les animations » : une image fixe de l'éclair, sans tremblement ni flash
    if (still) {
      draw(STRIKE + 0.05, 0);
      const t = window.setTimeout(stop, 2500);
      return () => {
        cleanup();
        window.clearTimeout(t);
      };
    }

    let raf = 0;
    let start = 0;
    let last = 0;
    const frame = (now: number) => {
      if (!start) start = last = now;
      const t = (now - start) / 1000;
      if (t >= END) return stop();
      draw(t, Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cleanup();
      cancelAnimationFrame(raf);
    };
  }, [run]);

  if (!run) return null;
  return <canvas ref={ref} className="hollow" aria-hidden="true" />;
}
