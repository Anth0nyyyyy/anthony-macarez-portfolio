import { useEffect, useRef } from 'react';

// Fond : champ de points en quinconce.
// - à l'ouverture, les points apparaissent en vague depuis le centre ;
// - au repos, ils « respirent » (deux ondes lentes qui se croisent) ;
// - la souris les écarte doucement et les rougit, la couleur s'efface en laissant une traînée ;
// - un clic (ou un tap) lance une onde de choc rouge, comme un ballon qui frappe le sol ;
// - au défilement, le champ glisse plus lentement que la page.
// Avec « réduire les animations », le champ est dessiné une fois, immobile.

const GAP = 28; // écart horizontal entre deux points (px)
const ROW = GAP * 0.866; // écart vertical : rangées en quinconce (triangles équilatéraux)
const PARALLAX = 0.18; // le champ défile à 18 % de la page

const MOUSE_R = 150; // rayon d'influence de la souris (px)
const MOUSE_PUSH = 9; // écart maximal d'un point sous la souris (px)
const EASE = 0.14; // vitesse de retour des points à leur place (part rattrapée par image)
const HEAT_LIFE = 650; // temps pour qu'un point rougi perde ~63 % de sa couleur (ms)

const WAVE_SPEED = 0.75; // vitesse de l'onde de choc (px/ms)
const WAVE_BAND = 46; // épaisseur de l'onde (px)
const WAVE_REACH = 720; // distance où l'onde s'est éteinte (px)
const WAVE_PUSH = 7; // écart des points au passage de l'onde (px)
const MAX_WAVES = 8;
const BURST = 6; // ondes lancées par l'événement « dots:burst » (code Konami)
const BURST_STEP = 170; // écart entre deux ondes de la salve (ms)

const INTRO_SPREAD = 1100; // durée de la vague d'apparition, du centre aux coins (ms)
const INTRO_FADE = 450; // durée d'apparition d'un point (ms)

const INK = [238, 232, 224]; // --text
const RED = [224, 38, 28]; // --red

type Wave = { x: number; y: number; t0: number };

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
    let cols = 0;
    let rows = 0;
    // État de chaque point : décalage (ox, oy) et chaleur (0 = crème, 1 = rouge).
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let heat = new Float32Array(0);
    let mx = -9e3;
    let my = -9e3;
    const waves: Wave[] = [];
    const start = performance.now();
    let last = start;
    let raf = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cols = Math.ceil(w / GAP) + 2;
      rows = Math.ceil(h / ROW) + 4;
      ox = new Float32Array(cols * rows);
      oy = new Float32Array(cols * rows);
      heat = new Float32Array(cols * rows);
      if (still) draw(start + INTRO_SPREAD + INTRO_FADE);
    };

    const draw = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const t = (now - start) / 1000;
      const cool = Math.exp(-dt / HEAT_LIFE);
      const intro = now - start;
      const cx = w / 2;
      const cy = h / 2;
      const far = Math.hypot(cx, cy) || 1;

      // Le champ glisse avec le défilement ; on boucle sur deux rangées pour garder le quinconce.
      const off = still ? 0 : (window.scrollY * PARALLAX) % (ROW * 2);
      // Ondes encore visibles.
      for (let i = waves.length - 1; i >= 0; i--) {
        if ((now - waves[i].t0) * WAVE_SPEED > WAVE_REACH + WAVE_BAND) waves.splice(i, 1);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let r = 0; r < rows; r++) {
        const by = (r - 2) * ROW - off;
        const shift = r % 2 ? GAP / 2 : 0;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const bx = (c - 1) * GAP + shift;

          // Respiration : deux ondes lentes qui se croisent.
          const breath = Math.sin(bx * 0.011 + t * 0.55) * Math.cos(by * 0.014 - t * 0.4) * 0.5 + 0.5;

          // Où le point veut aller (tx, ty) et combien il chauffe (hot).
          let tx = 0;
          let ty = 0;
          let hot = 0;

          const dx = bx - mx;
          const dy = by - my;
          const d = Math.hypot(dx, dy);
          if (d < MOUSE_R && d > 0.01) {
            const k = 1 - d / MOUSE_R;
            const push = k * k * MOUSE_PUSH;
            tx += (dx / d) * push;
            ty += (dy / d) * push;
            hot = k;
          }

          for (const wv of waves) {
            const radius = (now - wv.t0) * WAVE_SPEED;
            const wx = bx - wv.x;
            const wy = by - wv.y;
            const wd = Math.hypot(wx, wy);
            const gap = Math.abs(wd - radius);
            if (gap < WAVE_BAND && wd > 0.01) {
              const k = (1 - gap / WAVE_BAND) * (1 - radius / WAVE_REACH);
              if (k > 0) {
                tx += (wx / wd) * k * WAVE_PUSH;
                ty += (wy / wd) * k * WAVE_PUSH;
                hot = Math.max(hot, k * 0.9);
              }
            }
          }

          ox[i] += (tx - ox[i]) * EASE;
          oy[i] += (ty - oy[i]) * EASE;
          heat[i] = Math.max(heat[i] * cool, hot);
          const hv = heat[i];

          // Apparition en vague depuis le centre.
          let show = 1;
          if (!still && intro < INTRO_SPREAD + INTRO_FADE) {
            const delay = (Math.hypot(bx - cx, by - cy) / far) * INTRO_SPREAD;
            show = Math.min(Math.max((intro - delay) / INTRO_FADE, 0), 1);
            if (show === 0) continue;
          }

          const mix = Math.min(hv * 1.4, 1);
          const red = Math.round(INK[0] + (RED[0] - INK[0]) * mix);
          const green = Math.round(INK[1] + (RED[1] - INK[1]) * mix);
          const blue = Math.round(INK[2] + (RED[2] - INK[2]) * mix);
          const alpha = (0.07 + breath * 0.09 + hv * 0.65) * show;
          const size = (0.8 + breath * 0.45 + hv * 1.5) * (0.6 + show * 0.4);

          ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bx + ox[i], by + oy[i], size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return; // au doigt, pas de traînée qui reste collée
      mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => {
      mx = my = -9e3;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      waves.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
      if (waves.length > MAX_WAVES) waves.shift();
    };
    // Salve d'ondes : une au centre, puis au hasard sur l'écran.
    const timers: number[] = [];
    const onBurst = () => {
      for (let k = 0; k < BURST; k++) {
        timers.push(
          window.setTimeout(() => {
            const x = k === 0 ? w / 2 : w * (0.15 + Math.random() * 0.7);
            const y = k === 0 ? h / 2 : h * (0.15 + Math.random() * 0.7);
            waves.push({ x, y, t0: performance.now() });
            if (waves.length > MAX_WAVES) waves.shift();
          }, k * BURST_STEP),
        );
      }
    };
    // Onglet caché : on arrête la boucle.
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('dots:burst', onBurst);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('dots:burst', onBurst);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}
