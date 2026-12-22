// Easter egg JJK : l'extension du territoire de Gojo, « Vide infini » (無量空処), entièrement dessinée en code.
// Déclencheurs : taper « gojo », ou cliquer 5 fois vite sur la photo. Échap ou un clic l'interrompt.
// Déroulé : un œil s'ouvre dans le noir, on plonge dans sa pupille jusqu'à un trou noir qui aspire
// les mots de la page, puis l'image se fige, se fissure et tombe en éclats sur la page revenue.
import { infiniteVoid } from '../data/fun';
import { clamp, easeOut, mix, openStage, span } from './cinema';
import frag from './infinite-void.frag?raw';

// Moments clés, en secondes
const OPEN = 0.5; // la paupière se lève
const DIVE = 2.4; // plongeon dans la pupille
const VOID = 3.8; // le trou noir
const NAME = 4.2; // nom de la technique
const CRACK = 7.4; // tout se fige et se fissure
const SHATTER = 8; // les éclats tombent
const END = 9.8;

const GLOW = '120, 190, 255';
const TAU = Math.PI * 2;

type Point = { x: number; y: number };
type Word = { img: HTMLCanvasElement; angle: number; phase: number; speed: number; size: number };
// Éclat : un triangle autour de son centre, et sa chute
type Shard = Point & { pts: Point[]; near: number; vx: number; vy: number; spin: number; flip: number; shift: Point; tint: number };

// Un mot dessiné une fois pour toutes, haut de 40 px : étirer une image coûte bien moins que redessiner du texte déformé.
function wordImage(text: string): HTMLCanvasElement {
  const img = document.createElement('canvas');
  const ctx = img.getContext('2d');
  if (!ctx) return img;
  const font = "600 28px 'Instrument Sans Variable', sans-serif";
  ctx.font = font;
  img.width = Math.ceil(ctx.measureText(text).width) + 4;
  img.height = 40;
  ctx.font = font; // changer la taille du canvas remet la police à zéro
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#cfe6ff';
  ctx.fillText(text, 2, 20);
  return img;
}

// Verre brisé : des anneaux coupés en secteurs autour de l'impact, chaque case donnant deux triangles.
function breakGlass(o: Point, radius: number): Shard[] {
  const rings = [0, 0.05, 0.13, 0.26, 0.45, 0.7, 1.25];
  const sectors = 13;
  const nodes = rings.map((r, i) =>
    Array.from({ length: sectors }, (_, s) => {
      const a = ((s + (i % 2) / 2 + (Math.random() - 0.5) * 0.55) / sectors) * TAU;
      const d = radius * r * (i < rings.length - 1 ? 0.85 + Math.random() * 0.3 : 1);
      return { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d };
    }),
  );
  const shards: Shard[] = [];
  const add = (...tri: Point[]) => {
    const x = (tri[0].x + tri[1].x + tri[2].x) / 3;
    const y = (tri[0].y + tri[1].y + tri[2].y) / 3;
    const near = clamp(Math.hypot(x - o.x, y - o.y) / radius);
    const a = Math.atan2(y - o.y, x - o.x);
    const v = 90 + Math.random() * 260 + 260 * (1 - near);
    shards.push({
      x, y, near,
      pts: tri.map((p) => ({ x: p.x - x, y: p.y - y })),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 120,
      spin: (Math.random() - 0.5) * 3,
      flip: (Math.random() - 0.5) * 7,
      shift: { x: (Math.random() - 0.5) * 26, y: (Math.random() - 0.5) * 26 },
      tint: Math.random() * 0.12,
    });
  };
  for (let i = 1; i < rings.length; i++)
    for (let s = 0; s < sectors; s++) {
      // un anneau sur deux est décalé d'un demi-secteur : la diagonale change de sens
      const n = (s + 1) % sectors;
      const [a, b, c, d] = [nodes[i - 1][s], nodes[i - 1][n], nodes[i][s], nodes[i][n]];
      if (i === 1) add(a, c, d);
      else if (i % 2) add(a, b, c), add(b, c, d);
      else add(a, c, d), add(a, b, d);
    }
  return shards;
}

export function playInfiniteVoid(cv: HTMLCanvasElement, stop: () => void): () => void {
  const stage = openStage(cv, frag, ['uTime', 'uOpen', 'uZoom', 'uDist', 'uWarp']);
  if (!stage) return () => {};
  const { ctx, still, w, h, backdrop, caption, run } = stage;

  const cx = w / 2;
  const cy = h / 2;
  const far = Math.hypot(cx, cy);
  const horizon = Math.min(w, h) * 0.27; // bord du trou noir à l'écran
  const base = Math.min(w * 0.08, 64); // taille des kanji

  // Le vide noie l'esprit sous l'information : ici, les projets, compétences et passions de la page.
  const pageWords = Array.from(document.querySelectorAll('main :is(h4, .skill, .passions h3)'), (el) => el.textContent?.trim() ?? '');
  const words: Word[] = Array.from({ length: pageWords.length && Math.min(90, w / 10) }, () => ({
    img: wordImage(pageWords[Math.floor(Math.random() * pageWords.length)]),
    angle: Math.random() * TAU,
    phase: Math.random(),
    speed: 0.22 + Math.random() * 0.3,
    size: 11 + Math.random() * 15,
  }));

  let snap: HTMLCanvasElement | null = null; // l'image figée, découpée en éclats
  let shards: Shard[] = [];

  const drawScene = (t: number) => {
    ctx.globalAlpha = still ? 1 : span(t, 0, OPEN);
    ctx.fillStyle = '#020308';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    if (!still && t < OPEN) return;
    const dive = span(t, DIVE, VOID);
    const lid = 0.3 * easeOut(span(t, OPEN, OPEN + 0.5)) + 0.7 * easeOut(span(t, OPEN + 0.6, OPEN + 1.1));
    const zoom = (1 + 0.1 * span(t, OPEN, DIVE)) * Math.exp(Math.log(70) * dive ** 2.2);
    const dist = mix(70, 13.5, easeOut(span(t, DIVE + 0.3, VOID + 0.5))) - 2.2 * span(t, VOID, CRACK);
    const warp = span(t, DIVE + 0.4, VOID - 0.3) * (1 - span(t, VOID, VOID + 0.9));
    backdrop([t, lid, zoom, dist, warp], still ? 0 : 12 * dive * (1 - span(t, VOID, VOID + 0.6)));
  };

  // Les mots tombent en spirale vers l'horizon, étirés par la gravité.
  const drawWords = (t: number) => {
    const show = still ? 1 : span(t, VOID, VOID + 0.8);
    if (!show) return;
    for (const o of words) {
      const p = (o.phase + t * o.speed) % 1;
      const r = mix(horizon, far * 1.15, (1 - p) ** 1.6);
      const a = o.angle + 2.4 * p * p;
      ctx.save();
      ctx.globalAlpha = show * 0.75 * span(p, 0, 0.2) * (1 - span(p, 0.5, 0.8));
      ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.rotate(Math.cos(a) < 0 ? a + Math.PI : a); // toujours lisible, jamais à l'envers
      ctx.scale((o.size / 28) * (1 + p), (o.size / 28) * (1 - p * 0.7));
      ctx.drawImage(o.img, -o.img.width / 2, -20);
      ctx.restore();
    }
  };

  const drawShards = (t: number) => {
    if (!snap) return;
    // avant la chute, l'image entière reste dessous : pas de jour entre les éclats
    if (t < SHATTER) ctx.drawImage(snap, 0, 0, w, h);
    const reach = easeOut(span(t, CRACK, CRACK + 0.35)); // les fissures partent du centre
    ctx.lineJoin = 'round';
    for (const s of shards) {
      if (s.near > reach) continue;
      const fall = Math.max(0, t - SHATTER - s.near * 0.25);
      const alpha = 1 - span(fall, 0.7, 1.4);
      if (!alpha) continue;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x + s.vx * fall, s.y + s.vy * fall + 900 * fall * fall);
      ctx.rotate(s.spin * fall);
      ctx.scale(Math.cos(s.flip * fall), 1);
      ctx.beginPath();
      for (const p of s.pts) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      // chaque éclat dévie un peu l'image, comme du vrai verre
      ctx.drawImage(snap, s.shift.x - s.x - 13, s.shift.y - s.y - 13, w + 26, h + 26);
      ctx.fillStyle = `rgba(200, 228, 255, ${s.tint})`;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(215, 236, 255, .75)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
    const flash = t < SHATTER ? 0 : 0.45 * (1 - span(t, SHATTER, SHATTER + 0.3));
    ctx.fillStyle = `rgba(225, 240, 255, ${flash})`;
    ctx.fillRect(0, 0, w, h);
  };

  const draw = (t: number) => {
    if (!snap) {
      drawScene(t);
      drawWords(t);
      caption(t, infiniteVoid.expansion, OPEN + 0.9, DIVE + 0.5, base * 0.8, GLOW);
      caption(t, infiniteVoid.name, NAME, END, Math.min(w * 0.13, 100), GLOW);
      if (still || t < CRACK) return;
      snap = document.createElement('canvas');
      snap.width = cv.width;
      snap.height = cv.height;
      snap.getContext('2d')?.drawImage(cv, 0, 0);
      shards = breakGlass({ x: cx, y: cy }, far);
    }
    ctx.clearRect(0, 0, w, h);
    drawShards(t);
  };

  return run(stop, END, NAME + 1.5, draw);
}
