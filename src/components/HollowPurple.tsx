import { useEffect, useRef, useState } from 'react';

// Easter egg JJK : le « Hollow Purple » (虚式「茈」) de Gojo, entièrement dessiné en code.
// Déclencheurs : taper « gojo », ou cliquer 5 fois vite sur la photo. Échap ou un clic l'interrompt.
// Déroulé : incantation, le bleu aspire, le rouge repousse, ils fusionnent en violet,
// puis le tir traverse l'écran et efface une bande de la page, qui se referme.

const WORD = 'gojo';
const TAPS = 5;

// Moments clés, en secondes
const OPEN = 0.3; // première réplique
const BLUE_AT = 1.5;
const RED_AT = 2.1;
const CHANT_AT = 2.4; // incantation
const MERGE = 5.4; // le bleu et le rouge se rapprochent
const COLLIDE = 6.2; // fusion
const FIRE = 7.5; // tir
const GONE = 8.2; // la sphère a quitté l'écran
const CLOSE = 8.9; // la bande effacée se referme
const END = 10;

const CHANT: [string, string][] = [
  ['九綱', 'Neuf cordes'],
  ['偏光', 'Lumière polarisée'],
  ['烏と声明', 'Le corbeau et la déclaration'],
  ['表裏の間', 'Entre l’endroit et l’envers'],
];
const STEP = (MERGE - CHANT_AT) / CHANT.length;

const BLUE = '70, 150, 255';
const RED = '255, 55, 75';
const PURPLE = '165, 80, 255';
const SPARK = '235, 215, 255';
const JP = "'Yu Mincho', 'Hiragino Mincho ProN', 'Noto Serif JP', serif";
const TAU = Math.PI * 2;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeIn = (p: number) => p * p * p;
const easeOut = (p: number) => 1 - (1 - p) ** 3;

type Point = { x: number; y: number };
type Particle = Point & { vx: number; vy: number; age: number; life: number; rgb: string; size: number; pull?: Point };

export function HollowPurple() {
  const [run, setRun] = useState(0); // 0 : rien à l'écran
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let typed = '';
    let taps: number[] = [];
    // une animation en cours n'est pas relancée
    const fire = () => setRun((r) => r || Date.now());
    const onKey = (e: KeyboardEvent) => {
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      if (typed === WORD) fire();
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.hero__photo')) return;
      taps = [...taps.filter((t) => e.timeStamp - t < 2000), e.timeStamp];
      if (taps.length >= TAPS) {
        taps = [];
        fire();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClick);
    };
  }, []);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!run || !cv || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = w / 2;
    const cy = h * 0.42; // un peu au-dessus du centre : le texte va dessous
    const R = Math.min(w, h) * 0.06; // rayon de base des sphères
    const gap = Math.min(w * 0.3, 380);
    const x0 = Math.max(R * 3, w * 0.16); // le violet recule jusqu'ici avant de partir
    const TH = R * 3.4; // hauteur de la bande effacée
    const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    const textY = h * 0.8;
    const base = Math.min(w * 0.08, 64); // taille des kanji

    const parts: Particle[] = [];
    const blue: Point = { x: 0, y: 0 };
    const red: Point = { x: 0, y: 0 };
    const purple: Point = { x: 0, y: 0 };
    let burst = false;
    let shot = false;

    const blueX = (t: number) => cx - gap * (1 - easeIn(span(t, MERGE, COLLIDE)));
    const redX = (t: number) => cx + gap * (1 - easeIn(span(t, MERGE, COLLIDE)));
    // le violet recule un peu, puis part vers la droite en accélérant
    const purpleX = (t: number) =>
      t < FIRE ? cx + (x0 - cx) * easeOut(span(t, COLLIDE + 0.3, FIRE)) : x0 + (w + R * 8 - x0) * easeIn(span(t, FIRE, GONE));
    const purpleR = (t: number) => R * (1 + 0.7 * span(t, COLLIDE, FIRE) + 0.2 * span(t, FIRE, GONE)) * (1 + Math.sin(t * 40) * 0.03);

    const spawn = (p: Particle) => {
      if (parts.length < 800) parts.push(p);
    };
    // n particules en moyenne (la partie décimale est tirée au hasard)
    const emit = (n: number, make: () => void) => {
      for (; n > 0; n--) if (n >= 1 || Math.random() < n) make();
    };
    // particules aspirées en spirale vers une sphère
    const inward = (o: Point, r: number, rgb: string) => {
      const a = Math.random() * TAU;
      const d = r * (3 + Math.random() * 2);
      spawn({ x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d, vx: -Math.sin(a) * 160, vy: Math.cos(a) * 160, age: 0, life: 1.4, rgb, size: 1 + Math.random() * 1.5, pull: o });
    };
    // particules projetées hors d'une sphère
    const outward = (o: Point, r: number, rgb: string, speed: number) => {
      const a = Math.random() * TAU;
      const v = speed * (0.4 + Math.random());
      spawn({ x: o.x + Math.cos(a) * r * 0.8, y: o.y + Math.sin(a) * r * 0.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.4 + Math.random() * 0.7, rgb, size: 1 + Math.random() * 2 });
    };
    // éclats arrachés aux bords de la bande effacée
    const debris = (right: number, th: number) => {
      const side = Math.random() < 0.5 ? -1 : 1;
      spawn({
        x: x0 + Math.random() * (right - x0),
        y: cy + (side * th) / 2,
        vx: (Math.random() - 0.5) * 220,
        vy: side * (120 + Math.random() * 480),
        age: 0,
        life: 0.5 + Math.random() * 0.8,
        rgb: Math.random() < 0.6 ? PURPLE : '215, 205, 235',
        size: 1 + Math.random() * 2.5,
      });
    };

    const update = (dt: number) => {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.pull) {
          const dx = p.pull.x - p.x;
          const dy = p.pull.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < R * 0.4) p.age = p.life;
          p.vx = (p.vx + (dx / d) * 2600 * dt) * Math.exp(-dt * 3);
          p.vy = (p.vy + (dy / d) * 2600 * dt) * Math.exp(-dt * 3);
        } else {
          p.vx *= Math.exp(-dt * 2.5);
          p.vy *= Math.exp(-dt * 2.5);
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.age >= p.life) parts.splice(i, 1);
      }
    };

    // sphère : cœur blanc, couleur autour, halo qui s'éteint
    const orb = (o: Point, r: number, rgb: string, a = 1) => {
      if (r <= 0) return;
      const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r * 3.2);
      g.addColorStop(0, `rgba(255, 255, 255, ${a})`);
      g.addColorStop(0.16, `rgba(255, 255, 255, ${a})`);
      g.addColorStop(0.3, `rgba(${rgb}, ${a})`);
      g.addColorStop(0.55, `rgba(${rgb}, ${a * 0.35})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, r * 3.2, 0, TAU);
      ctx.fill();
    };
    const ring = (o: Point, r: number, rgb: string, a: number, width = 1.5) => {
      ctx.strokeStyle = `rgba(${rgb}, ${a})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(o.x, o.y, r, 0, TAU);
      ctx.stroke();
    };
    const lightning = (o: Point, r: number) => {
      ctx.strokeStyle = 'rgba(225, 200, 255, .85)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        let a = Math.random() * TAU;
        let d = r * 0.9;
        ctx.beginPath();
        ctx.moveTo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d);
        for (let s = 0; s < 6; s++) {
          a += (Math.random() - 0.5) * 0.55;
          d += r * 0.32;
          ctx.lineTo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d);
        }
        ctx.stroke();
      }
    };
    // une réplique : kanji, puis la traduction en dessous
    const caption = (t: number, kanji: string, fr: string, start: number, dur: number, size: number) => {
      const a = Math.min(span(t, start, start + 0.2), 1 - span(t, start + dur - 0.25, start + dur));
      if (a <= 0) return;
      const rise = (1 - easeOut(span(t, start, start + 0.5))) * 14;
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `600 ${size}px ${JP}`;
      ctx.fillStyle = '#f4eefc';
      ctx.shadowColor = `rgba(${PURPLE}, .9)`;
      ctx.shadowBlur = 22;
      ctx.fillText(kanji, cx, textY + rise);
      ctx.shadowBlur = 0;
      ctx.font = `500 ${Math.max(14, size * 0.28)}px 'Instrument Sans Variable', sans-serif`;
      ctx.fillStyle = 'rgba(235, 229, 220, .75)';
      ctx.fillText(fr, cx, textY + size * 0.6 + rise);
      ctx.globalAlpha = 1;
    };

    const draw = (t: number, dt: number) => {
      blue.x = blueX(t);
      blue.y = cy + Math.sin(t * 4) * 6;
      red.x = redX(t);
      red.y = cy + Math.sin(t * 4 + 2) * 6;
      purple.x = purpleX(t);
      purple.y = cy;
      const rb = R * easeOut(span(t, BLUE_AT, BLUE_AT + 0.6));
      const rr = R * easeOut(span(t, RED_AT, RED_AT + 0.6));
      const pr = purpleR(t);
      const right = t < GONE ? purple.x : w + TH;
      const th = TH * (1 - easeIn(span(t, CLOSE, END - 0.2)));

      if (dt) {
        if (t >= BLUE_AT && t < COLLIDE) emit(150 * dt, () => inward(blue, rb, BLUE));
        if (t >= RED_AT && t < COLLIDE) emit(170 * dt, () => outward(red, rr, RED, 300));
        if (!burst && t >= COLLIDE) {
          burst = true;
          emit(160, () => outward(purple, R, PURPLE, 950));
          emit(60, () => outward(purple, R, SPARK, 700));
        }
        if (t >= COLLIDE && t < FIRE) {
          emit(240 * dt, () => inward(purple, pr, PURPLE));
          emit(60 * dt, () => outward(purple, pr, SPARK, 280));
        }
        if (!shot && t >= FIRE) {
          shot = true;
          emit(120, () => outward(purple, pr, SPARK, 800));
        }
        if (t >= FIRE && t < GONE) emit(280 * dt, () => outward(purple, pr, PURPLE, 520));
        if (t >= FIRE && t < CLOSE) emit((t < GONE ? 340 : 140) * dt, () => debris(Math.min(right, w), th));
        update(dt);
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);

      // voile sombre ; au tir, il s'éclaircit et la page réapparaît, entaillée
      let dark = 0.9 * span(t, 0, 0.5);
      if (t > FIRE) dark = 0.9 - 0.62 * easeOut(span(t, FIRE, FIRE + 0.4));
      dark *= 1 - span(t, CLOSE + 0.3, END);
      ctx.fillStyle = `rgba(4, 2, 10, ${dark})`;
      ctx.fillRect(0, 0, w, h);

      // la bande effacée : du noir, bordé de violet
      if (t >= FIRE && th > 0.5) {
        ctx.beginPath();
        ctx.roundRect(x0 - th / 2, cy - th / 2, right - x0 + th / 2, th, th / 2);
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = `rgb(${PURPLE})`;
        ctx.shadowBlur = 26;
        ctx.strokeStyle = `rgba(${PURPLE}, ${1 - 0.5 * span(t, GONE, CLOSE)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.save();
      // tremblement : à la fusion, pendant la charge, puis au tir
      let shake = 14 * (1 - span(t, COLLIDE, COLLIDE + 0.5)) * (t >= COLLIDE ? 1 : 0);
      if (t >= COLLIDE + 0.5 && t < FIRE) shake = 6 * span(t, COLLIDE + 0.5, FIRE);
      if (t >= FIRE) shake = 18 * (1 - span(t, FIRE, FIRE + 0.9));
      if (still) shake = 0;
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.globalCompositeOperation = 'lighter';

      if (t >= BLUE_AT && t < COLLIDE) {
        // le bleu aspire : des anneaux qui se resserrent
        for (let k = 0; k < 3; k++) {
          const p = (t * 1.1 + k / 3) % 1;
          ring(blue, rb * (3.4 - 2.4 * p), BLUE, p * 0.5);
        }
        orb(blue, rb, BLUE);
      }
      if (t >= RED_AT && t < COLLIDE) {
        // le rouge repousse : des anneaux qui s'écartent
        for (let k = 0; k < 3; k++) {
          const p = (t * 1.4 + k / 3) % 1;
          ring(red, rr * (1 + 2.4 * p), RED, (1 - p) * 0.5);
        }
        orb(red, rr, RED);
      }
      if (t >= COLLIDE && t < GONE + 0.1) {
        // le bleu et le rouge tournent encore dans le violet, puis s'y fondent
        const mix = 1 - span(t, COLLIDE, COLLIDE + 0.9);
        ctx.lineWidth = pr * 0.25;
        for (const [rgb, off] of [[BLUE, 0], [RED, Math.PI]] as const) {
          ctx.strokeStyle = `rgba(${rgb}, ${mix * 0.9})`;
          ctx.beginPath();
          ctx.arc(purple.x, purple.y, pr * 1.15, t * 9 + off, t * 9 + off + 1.8);
          ctx.stroke();
        }
        if (t < FIRE) {
          for (let k = 0; k < 3; k++) {
            const p = (t * 1.6 + k / 3) % 1;
            ring(purple, pr * (3.6 - 2.6 * p), PURPLE, p * 0.6, 2);
          }
          lightning(purple, pr);
        }
        orb(purple, pr * (t >= FIRE ? 1.15 : 1), PURPLE);
      }
      // onde de choc de la fusion : un anneau, et les points qu'il traverse s'allument
      if (t >= COLLIDE && t < COLLIDE + 1) {
        const p = span(t, COLLIDE, COLLIDE + 1);
        const r = far * easeOut(p);
        ring({ x: cx, y: cy }, r, '200, 160, 255', 1 - p, 3 + 16 * (1 - p));
        ctx.fillStyle = `rgba(${PURPLE}, ${1 - p})`;
        for (let y = 14; y < h; y += 28)
          for (let x = 14; x < w; x += 28) {
            const near = 1 - Math.abs(Math.hypot(x - cx, y - cy) - r) / 110;
            if (near <= 0) continue;
            ctx.beginPath();
            ctx.arc(x, y, 1 + near * 3, 0, TAU);
            ctx.fill();
          }
      }

      for (const p of parts) {
        ctx.strokeStyle = `rgba(${p.rgb}, ${1 - p.age / p.life})`;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
      }

      // éclairs blancs : à la fusion, puis au tir
      const flash = Math.max(0.85 * (1 - span(t, COLLIDE, COLLIDE + 0.3)) * (t >= COLLIDE ? 1 : 0), 0.6 * (1 - span(t, FIRE, FIRE + 0.25)) * (t >= FIRE ? 1 : 0));
      if (flash > 0 && !still) {
        ctx.fillStyle = `rgba(235, 220, 255, ${flash})`;
        ctx.fillRect(-20, -20, w + 40, h + 40);
      }
      ctx.restore();

      ctx.globalCompositeOperation = 'source-over';
      caption(t, '天上天下唯我独尊', 'Entre ciel et terre, je suis le seul digne d’honneur', OPEN, 2, base * 0.85);
      CHANT.forEach(([k, f], i) => caption(t, k, f, CHANT_AT + i * STEP, STEP, base));
      caption(t, '虚式「茈」', 'Technique du vide : Violet', COLLIDE + 0.1, FIRE + 0.5 - COLLIDE, Math.min(w * 0.13, 110));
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

    // « réduire les animations » : une image fixe, sans tremblement ni éclair
    if (still) {
      draw(COLLIDE + 0.7, 0);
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
