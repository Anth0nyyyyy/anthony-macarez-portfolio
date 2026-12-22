// Socle commun aux easter eggs plein écran (Gojo et Eren) : décor WebGL, halo, répliques, boucle d'animation.
import common from './cinema.glsl?raw';

const JP = "'Yu Mincho', 'Hiragino Mincho ProN', 'Noto Serif JP', serif";

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const easeOut = (p: number) => 1 - (1 - p) ** 3;

// Le décor, rendu par la carte graphique dans son propre canvas. Sans WebGL : null, le fond reste noir.
function createScene(frag: string, names: readonly string[]) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false });
  // copie 2D de l'image : lire le canvas WebGL est lent, on ne le fait qu'une fois par image
  const copy = document.createElement('canvas');
  const copyCtx = copy.getContext('2d');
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
  add(gl.FRAGMENT_SHADER, common + frag);
  gl.linkProgram(program);
  gl.useProgram(program);
  const uRes = gl.getUniformLocation(program, 'uRes');
  const uniforms = names.map((name) => gl.getUniformLocation(program, name));
  return {
    canvas: copy,
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    render(w: number, h: number, values: number[]) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = copy.width = w;
        canvas.height = copy.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      uniforms.forEach((u, i) => gl.uniform1f(u, values[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      copyCtx.globalCompositeOperation = 'copy'; // remplace tout, transparence comprise
      copyCtx.drawImage(canvas, 0, 0);
    },
  };
}

// Prépare le canvas plein écran. names : les uniforms du shader, dans l'ordre des valeurs passées à backdrop().
export function openStage(cv: HTMLCanvasElement, frag: string, names: readonly string[]) {
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = w * dpr;
  cv.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let scene: ReturnType<typeof createScene> | undefined;
  // Résolution du décor : 800 000 pixels au plus, réduite en route si la machine peine (jamais sous 200 000 environ).
  let scale = Math.min(dpr, Math.sqrt(8e5 / (w * h)));
  const bloom = document.createElement('canvas');
  bloom.width = 96;
  bloom.height = Math.max(1, Math.round((96 * h) / w));
  const bctx = bloom.getContext('2d');
  if (bctx) bctx.imageSmoothingQuality = 'high'; // sinon les traits fins laissent des taches

  // Dessine le décor et son halo. Le premier appel compile le shader, ce qui fige la page jusqu'à une seconde :
  // attendre que l'écran soit noir, ça ne se voit pas.
  const backdrop = (values: number[], shake = 0) => {
    if (scene === undefined) scene = createScene(frag, names);
    if (!scene) return;
    scene.render(Math.round(w * scale), Math.round(h * scale), values);
    const x = (Math.random() - 0.5) * shake;
    const y = (Math.random() - 0.5) * shake;
    ctx.drawImage(scene.canvas, x - shake, y - shake, w + shake * 2, h + shake * 2);
    if (!bctx) return;
    // halo : l'image réduite, multipliée par elle-même pour ne garder que le clair, puis étalée
    bctx.globalCompositeOperation = 'copy';
    bctx.drawImage(scene.canvas, 0, 0, bloom.width, bloom.height);
    bctx.globalCompositeOperation = 'multiply';
    bctx.drawImage(bloom, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5;
    ctx.drawImage(bloom, 0, 0, w, h);
    ctx.restore();
  };

  // Kanji lumineux, dessiné une seule fois : son flou coûte trop cher pour être refait à chaque image.
  const glyphs = new Map<string, HTMLCanvasElement>();
  const glyph = (c: string, size: number, side: number, glow: string) => {
    const known = glyphs.get(c + size);
    if (known) return known;
    const img = document.createElement('canvas');
    img.width = img.height = Math.ceil(side * dpr);
    const g = img.getContext('2d');
    if (g) {
      g.scale(dpr, dpr);
      g.textAlign = 'center';
      g.font = `600 ${size}px ${JP}`;
      g.shadowColor = `rgba(${glow}, .9)`;
      g.shadowBlur = 26 * dpr;
      g.fillStyle = '#f8f9fb';
      g.fillText(c, side / 2, side / 2);
    }
    glyphs.set(c + size, img);
    return img;
  };

  // une réplique : kanji, puis la traduction en dessous
  const caption = (t: number, [kanji, fr]: readonly [string, string], start: number, end: number, size: number, glow: string, shade = '2, 3, 8') => {
    const a = Math.min(span(t, start, start + 0.25), 1 - span(t, end - 0.25, end));
    if (a <= 0) return;
    const enter = easeOut(span(t, start, start + 0.7));
    const x = w / 2;
    const y = h * 0.84;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    // un voile sombre derrière le texte, pour le lire sur le décor
    const veil = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    veil.addColorStop(0, `rgba(${shade}, .8)`);
    veil.addColorStop(1, `rgba(${shade}, 0)`);
    ctx.save();
    ctx.translate(x, y - size * 0.1);
    ctx.scale(size * Math.max(4, kanji.length * 0.8), size * 1.7);
    ctx.fillStyle = veil;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    // les kanji se resserrent en arrivant
    const side = size * 2 + 80; // de la place pour le halo
    const gap = size * (1.12 + 0.5 * (1 - enter));
    [...kanji].forEach((c, i, all) => ctx.drawImage(glyph(c, size, side, glow), x + (i - (all.length - 1) / 2) * gap - side / 2, y - side / 2, side, side));
    ctx.fillStyle = 'rgba(232, 236, 242, .85)';
    const small = Math.max(14, size * 0.26);
    ctx.font = `500 ${small}px 'Instrument Sans Variable', sans-serif`;
    ctx.fillText(fr, x, y + size * 0.3 + small * 1.2);
    ctx.restore();
  };

  // Lance l'animation jusqu'à end ; Échap ou un clic l'arrête. Renvoie de quoi tout nettoyer.
  // « réduire les animations » : une seule image fixe, celle de l'instant stillAt.
  const run = (stop: () => void, end: number, stillAt: number, draw: (t: number, dt: number) => void) => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', stop);
    let raf = 0;
    let timer = 0;
    if (still) {
      draw(stillAt, 0);
      timer = window.setTimeout(stop, 2500);
    } else {
      let last = 0;
      let t = 0;
      let slow = 0; // durée moyenne d'une image
      const frame = (now: number) => {
        // pas borné : la compilation du shader ou un à-coup ne fait pas sauter la scène
        const dt = Math.min(0.05, (now - (last || now)) / 1000);
        last = now;
        t += dt;
        if (t >= end) return stop();
        slow = mix(slow, dt, 0.1);
        if (slow > 0.022 && scale * scale * w * h > 3e5) {
          scale *= 0.8;
          slow = 0;
        }
        draw(t, dt);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', stop);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      scene?.dispose();
    };
  };

  return { ctx, still, w, h, backdrop, caption, run };
}
