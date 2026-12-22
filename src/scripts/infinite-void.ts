// Easter egg JJK : l'extension du territoire de Gojo, « Vide infini » (無量空処), entièrement dessinée en code.
// Déclencheurs : taper « gojo », ou cliquer 5 fois vite sur la photo. Échap ou un clic l'interrompt.
// Déroulé : un œil s'ouvre dans le noir, on plonge dans sa pupille jusqu'à un trou noir qui aspire
// les mots de la page, puis l'image se fige, se fissure et tombe en éclats sur la page revenue.
import { infiniteVoid } from '../data/fun';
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
const JP = "'Yu Mincho', 'Hiragino Mincho ProN', 'Noto Serif JP', serif";
const TAU = Math.PI * 2;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const easeOut = (p: number) => 1 - (1 - p) ** 3;

type Point = { x: number; y: number };
type Word = { img: HTMLCanvasElement; angle: number; phase: number; speed: number; size: number };
// Éclat : un triangle autour de son centre, et sa chute
type Shard = Point & { pts: Point[]; near: number; vx: number; vy: number; spin: number; flip: number; shift: Point; tint: number };

const UNIFORMS = ['uRes', 'uTime', 'uOpen', 'uZoom', 'uDist', 'uWarp'] as const;

// Le décor, rendu par la carte graphique dans son propre canvas. Sans WebGL : null, le fond reste noir.
function createScene() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  // copie 2D de l'image : lire le canvas WebGL est lent, on ne le fait qu'une fois par image
  const copy = document.createElement('canvas');
  const copyCtx = copy.getContext('2d', { alpha: false });
  if (!gl || !copyCtx) return null;
  const program = gl.createProgram();
  const add = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  };
  // un seul triangle qui déborde de l'écran
  add(gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }');
  add(gl.FRAGMENT_SHADER, frag);
  gl.linkProgram(program);
  gl.useProgram(program);
  const [uRes, ...rest] = UNIFORMS.map((name) => gl.getUniformLocation(program, name));
  return {
    canvas: copy,
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    render(w: number, h: number, ...values: number[]) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = copy.width = w;
        canvas.height = copy.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      rest.forEach((u, i) => gl.uniform1f(u, values[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      copyCtx.drawImage(canvas, 0, 0);
    },
  };
}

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
  const ctx = cv.getContext('2d');
  if (!ctx) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = w * dpr;
  cv.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = w / 2;
  const cy = h / 2;
  const far = Math.hypot(cx, cy);
  const horizon = Math.min(w, h) * 0.27; // bord du trou noir à l'écran
  const base = Math.min(w * 0.08, 64); // taille des kanji

  let scene: ReturnType<typeof createScene> | undefined;
  // Résolution du décor : 800 000 pixels au plus, réduite en route si la machine peine.
  let scale = Math.min(dpr, Math.sqrt(8e5 / (w * h)));
  const bloom = document.createElement('canvas');
  bloom.width = 96;
  bloom.height = Math.max(1, Math.round((96 * h) / w));
  const bctx = bloom.getContext('2d');
  if (bctx) bctx.imageSmoothingQuality = 'high'; // sinon les traits fins laissent des taches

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
    if (!still && t < OPEN) return;
    // Compiler le shader fige la page jusqu'à une seconde : on attend que l'écran soit noir, ça ne se voit pas.
    if (scene === undefined) scene = createScene();
    if (!scene) return;
    const dive = span(t, DIVE, VOID);
    const lid = 0.3 * easeOut(span(t, OPEN, OPEN + 0.5)) + 0.7 * easeOut(span(t, OPEN + 0.6, OPEN + 1.1));
    const zoom = (1 + 0.1 * span(t, OPEN, DIVE)) * Math.exp(Math.log(70) * dive ** 2.2);
    const dist = mix(70, 13.5, easeOut(span(t, DIVE + 0.3, VOID + 0.5))) - 2.2 * span(t, VOID, CRACK);
    const warp = span(t, DIVE + 0.4, VOID - 0.3) * (1 - span(t, VOID, VOID + 0.9));
    scene.render(Math.round(w * scale), Math.round(h * scale), t, lid, zoom, dist, warp);

    const shake = still ? 0 : 12 * dive * (1 - span(t, VOID, VOID + 0.6));
    const x = (Math.random() - 0.5) * shake;
    const y = (Math.random() - 0.5) * shake;
    ctx.drawImage(scene.canvas, x - shake, y - shake, w + shake * 2, h + shake * 2);
    // halo : l'image réduite, multipliée par elle-même pour ne garder que le clair, puis étalée
    if (bctx) {
      bctx.globalCompositeOperation = 'source-over';
      bctx.drawImage(scene.canvas, 0, 0, bloom.width, bloom.height);
      bctx.globalCompositeOperation = 'multiply';
      bctx.drawImage(bloom, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= 0.5;
      ctx.drawImage(bloom, 0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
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

  // une réplique : kanji, puis la traduction en dessous
  const caption = (t: number, [kanji, fr]: readonly [string, string], start: number, end: number, size: number) => {
    const a = Math.min(span(t, start, start + 0.25), 1 - span(t, end - 0.25, end));
    if (a <= 0) return;
    const enter = easeOut(span(t, start, start + 0.7));
    const y = h * 0.84;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    // un voile sombre derrière le texte, pour le lire sur le disque
    const veil = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    veil.addColorStop(0, 'rgba(2, 3, 8, .8)');
    veil.addColorStop(1, 'rgba(2, 3, 8, 0)');
    ctx.save();
    ctx.translate(cx, y - size * 0.1);
    ctx.scale(size * 4, size * 1.7);
    ctx.fillStyle = veil;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.shadowColor = `rgba(${GLOW}, .9)`;
    ctx.shadowBlur = 26 * dpr;
    ctx.fillStyle = '#f3f9ff';
    ctx.font = `600 ${size}px ${JP}`;
    // les kanji se resserrent en arrivant
    const gap = size * (1.12 + 0.5 * (1 - enter));
    [...kanji].forEach((c, i, all) => ctx.fillText(c, cx + (i - (all.length - 1) / 2) * gap, y));
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(225, 236, 248, .85)';
    const small = Math.max(14, size * 0.26);
    ctx.font = `500 ${small}px 'Instrument Sans Variable', sans-serif`;
    ctx.fillText(fr, cx, y + size * 0.3 + small * 1.2);
    ctx.restore();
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
      caption(t, infiniteVoid.expansion, OPEN + 0.9, DIVE + 0.5, base * 0.8);
      caption(t, infiniteVoid.name, NAME, END, Math.min(w * 0.13, 100));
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

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') stop();
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('pointerdown', stop);
  const cleanup = () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('pointerdown', stop);
    scene?.dispose();
  };

  // « réduire les animations » : une image fixe du trou noir
  if (still) {
    draw(NAME + 1.5);
    const timer = window.setTimeout(stop, 2500);
    return () => {
      cleanup();
      window.clearTimeout(timer);
    };
  }

  let raf = 0;
  let last = 0;
  let t = 0;
  let slow = 0; // durée moyenne d'une image
  const frame = (now: number) => {
    // pas borné : la compilation du shader ou un à-coup ne fait pas sauter la scène
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += dt;
    if (t >= END) return stop();
    slow = mix(slow, dt, 0.1);
    if (slow > 0.022 && scale > 0.5) {
      scale *= 0.8;
      slow = 0;
    }
    draw(t);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cleanup();
    cancelAnimationFrame(raf);
  };
}
