// Easter egg SNK : la transformation d'Eren et le « Grand Terrassement » (地鳴らし), entièrement dessinés en code.
// Déclencheur : taper « eren ». Échap ou un clic l'interrompt.
// Déroulé : Eren seul sous l'orage, l'éclair doré le frappe, la vapeur s'ouvre sur des rangs de titans
// colossaux en marche ; un pied écrase l'écran, et la page réapparaît quand la vapeur se dissipe.
import { erenTitan } from '../data/fun';
import { easeOut, openStage, span } from './cinema';
import frag from './eren-titan.frag?raw';

// Moments clés, en secondes
const OPEN = 0.5; // l'orage apparaît
const RUMBLE = 1.4; // le ciel crépite
const STRIKE = 3; // l'éclair
const MARCH = 3.6; // la vapeur s'ouvre sur les titans
const NAME = 4.7; // « Grand Terrassement »
const STOMP = 8; // le pied descend
const SLAM = 8.7; // il écrase l'écran
const END = 10.6;

const SPEED = 5.6; // vitesse des titans
const STRIDE = 3.2; // longueur d'un pas, comme dans le shader

const GOLD = '255, 214, 110';
const FIRE = '255, 150, 60';
const HOT = '255, 250, 230';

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

export function playErenTitan(cv: HTMLCanvasElement, stop: () => void): () => void {
  const stage = openStage(cv, frag, ['uTime', 'uHell', 'uFlash', 'uFlashX', 'uWalk', 'uStomp', 'uSteam']);
  if (!stage) return () => {};
  const { ctx, still, w, h, backdrop, caption, run } = stage;

  const cx = w / 2;
  const unit = Math.min(w, h);
  const gy = h / 2 + unit * 0.245; // la ligne d'horizon du décor, là où se tient Eren
  const base = Math.min(w * 0.08, 64); // taille des kanji

  const sparks: Spark[] = [];
  let paths: Pt[][] = [];
  let nextBolt = 0;
  let flick = 0; // éclairs dans les nuages, avant la frappe
  let flickX = 0;
  let skyPaths: Pt[][] = [];
  let struck = false;
  let slammed = false;

  const burst = (n: number, y: number, speed: number) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * Math.random();
      const v = speed * (0.3 + Math.random());
      sparks.push({ x: cx, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.6 + Math.random() });
    }
  };

  const update = (t: number, dt: number) => {
    if (t >= RUMBLE && t < STRIKE - 0.2 && flick < 0.2 && Math.random() < dt * 4) {
      flick = 1;
      flickX = Math.random() - 0.5;
      const x = cx + flickX * w;
      skyPaths = bolt(x, x + (Math.random() - 0.5) * 120, h * (0.2 + Math.random() * 0.25));
    }
    flick = Math.max(0, flick - dt * 4);
    if (!struck && t >= STRIKE) {
      struck = true;
      burst(140, gy, 700);
    }
    if (!slammed && t >= SLAM) {
      slammed = true;
      burst(160, h * 0.6, 1100);
    }
    // braises qui montent pendant la marche
    if (t >= MARCH && t < STOMP && Math.random() < dt * 45)
      sparks.push({ x: Math.random() * w, y: h + 10, vx: (Math.random() - 0.5) * 120, vy: -500 - Math.random() * 500, age: 0, life: 1 + Math.random() });
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      s.vy += 700 * dt; // les étincelles retombent
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.age >= s.life) sparks.splice(i, 1);
    }
  };

  // Lueur faite de traits superposés, de plus en plus fins : bien plus léger qu'un vrai flou.
  const stroke = (list: Pt[][], layers: readonly (readonly [number, string])[]) => {
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const [width, color] of layers) {
      ctx.strokeStyle = color;
      list.forEach((path) => {
        ctx.lineWidth = path.length > 6 ? width : width * 0.45; // les branches sont plus fines
        ctx.beginPath();
        for (const p of path) ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
    }
  };

  // Eren de dos, en silhouette : cheveux attachés, cape qui claque au vent. L'unité est sa taille.
  const drawEren = (t: number) => {
    const size = unit * 0.15;
    const wind = Math.sin(t * 5) * 0.03 + Math.sin(t * 8.3) * 0.015;
    ctx.save();
    ctx.translate(cx, gy + size * 0.12);
    ctx.scale(size, size);
    ctx.fillStyle = '#040404';
    // jambes
    ctx.beginPath();
    ctx.moveTo(-0.11, -0.5);
    ctx.lineTo(-0.13, 0);
    ctx.lineTo(-0.045, 0);
    ctx.lineTo(0, -0.4);
    ctx.lineTo(0.05, 0);
    ctx.lineTo(0.135, 0);
    ctx.lineTo(0.11, -0.5);
    ctx.fill();
    // cape
    ctx.beginPath();
    ctx.moveTo(-0.06, -0.85);
    ctx.quadraticCurveTo(-0.17, -0.82, -0.19, -0.7);
    ctx.quadraticCurveTo(-0.2, -0.45, -0.2 + wind, -0.24);
    ctx.quadraticCurveTo(-0.08 + wind, -0.3, 0.02 + wind, -0.23);
    ctx.quadraticCurveTo(0.2 + wind * 2, -0.27, 0.37 + wind * 3, -0.3 + wind * 2);
    ctx.quadraticCurveTo(0.23 + wind, -0.5, 0.19, -0.7);
    ctx.quadraticCurveTo(0.17, -0.82, 0.06, -0.85);
    ctx.fill();
    // tête, mèches et chignon
    ctx.beginPath();
    ctx.ellipse(0, -0.925, 0.066, 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.012, -0.985, 0.036, 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.068, -0.94);
    ctx.lineTo(-0.085 + wind * 0.4, -0.83);
    ctx.lineTo(0.09 + wind, -0.825);
    ctx.lineTo(0.068, -0.94);
    ctx.fill();
    ctx.restore();
  };

  const draw = (t: number, dt: number) => {
    if (!still) update(t, dt);
    ctx.clearRect(0, 0, w, h);
    const marching = t >= STRIKE + 0.25;
    const walk = Math.max(0, t - MARCH + 0.6) * SPEED;

    if (t < SLAM) {
      ctx.globalAlpha = still ? 1 : span(t, 0, OPEN);
      ctx.fillStyle = '#050403';
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      if (!still && t < OPEN) return;
    }

    // chaque pas ébranle l'écran, de plus en plus fort ; puis le pied
    const step = walk / STRIDE;
    let shake = 0;
    if (t >= STRIKE) shake = 24 * (1 - span(t, STRIKE, STRIKE + 0.9));
    if (t >= MARCH && t < STOMP) shake = Math.max(shake, (4 + 9 * span(t, MARCH, STOMP)) * Math.exp(-5 * (step % 1)));
    if (t >= SLAM) shake = 34 * (1 - span(t, SLAM, SLAM + 0.7));
    if (still) shake = 0;

    // la vapeur : elle avale l'éclair, s'ouvre sur la marche, puis revient au moment de l'impact
    let steam = marching ? 1 - easeOut(span(t, MARCH, MARCH + 1.5)) : 0;
    if (t >= SLAM) steam = 1 - span(t, SLAM + 0.1, END - 0.1);
    const stomp = t < SLAM ? span(t, STOMP, SLAM) : 2;
    backdrop([t, marching ? 1 : 0, flick, flickX, walk, stomp, steam], shake);

    ctx.save();
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    if (!marching) {
      // l'orage monte doucement du noir
      ctx.fillStyle = `rgba(5, 4, 3, ${1 - span(t, OPEN, OPEN + 0.7)})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
      drawEren(t);
    }
    ctx.globalCompositeOperation = 'lighter';
    if (flick > 0) stroke(skyPaths, [[9, `rgba(${GOLD}, ${flick * 0.12})`], [4, `rgba(${GOLD}, ${flick * 0.25})`], [1.6, `rgba(${HOT}, ${flick * 0.8})`]]);

    // l'éclair : redessiné plusieurs fois, il s'élargit en boule de lumière
    if (t >= STRIKE - 0.08 && t < STRIKE + 0.6) {
      if (t >= nextBolt) {
        paths = [...bolt(cx + (Math.random() - 0.5) * w * 0.2, cx, gy), ...bolt(cx + (Math.random() - 0.5) * w * 0.5, cx, gy)];
        nextBolt = t + 0.07;
      }
      const a = 1 - span(t, STRIKE + 0.2, STRIKE + 0.6);
      stroke(paths, [
        [70, `rgba(${FIRE}, ${a * 0.05})`],
        [44, `rgba(${FIRE}, ${a * 0.09})`],
        [24, `rgba(${FIRE}, ${a * 0.2})`],
        [9, `rgba(${GOLD}, ${a * 0.7})`],
        [3, `rgba(${HOT}, ${a})`],
      ]);
    }
    if (t >= STRIKE && t < STRIKE + 1.2) {
      const p = span(t, STRIKE, STRIKE + 1.2);
      const r = unit * (0.1 + 1.3 * easeOut(p));
      const g = ctx.createRadialGradient(cx, gy, 0, cx, gy, r);
      g.addColorStop(0, `rgba(${HOT}, ${1 - p})`);
      g.addColorStop(0.35, `rgba(${p < 0.2 ? GOLD : FIRE}, ${0.7 * (1 - p)})`);
      g.addColorStop(1, `rgba(${FIRE}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }

    for (const s of sparks) {
      ctx.strokeStyle = `rgba(${FIRE}, ${1 - s.age / s.life})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.025, s.y - s.vy * 0.025);
      ctx.stroke();
    }

    const flash = t >= STRIKE ? 0.75 * (1 - span(t, STRIKE, STRIKE + 0.35)) : 0;
    if (flash > 0 && !still) {
      ctx.fillStyle = `rgba(255, 240, 200, ${flash})`;
      ctx.fillRect(-30, -30, w + 60, h + 60);
    }
    ctx.restore();

    caption(t, erenTitan.quote, OPEN + 0.3, STRIKE - 0.1, base * 0.7, GOLD);
    caption(t, erenTitan.name, NAME, STOMP + 0.2, Math.min(w * 0.13, 100), FIRE, '38, 7, 0');
  };

  return run(stop, END, NAME + 1.6, draw);
}
