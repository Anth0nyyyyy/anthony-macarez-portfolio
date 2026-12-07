import { useEffect, useRef } from 'react';

// Balayage du hero : le nom et la photo passent en caractères, de gauche à droite.
// Le balayage fait un aller-retour toutes les quelques secondes.
// Le canvas est transparent ailleurs : le vrai titre et la vraie image restent dessous.

const RAMP = " .':-=+*cs#%@"; // du plus sombre au plus clair
const CELL_W = 6; // taille d'un caractère (px)
const CELL_H = 9;
const FIRST = 2200; // premier passage après le chargement (ms)
const PAUSE = 5000; // repos entre deux passages (ms)
const SWEEP = 5000; // durée d'un aller-retour (ms)
const BG = '#0e0c0b'; // --black
const TEXT = '#ebe5dc'; // --text
const CODE = '01<>/{}[]=+*#%@'; // caractères qui remplissent les lettres
const ACCENT = '#d9a548'; // --accent

export function NameScan() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    const stage = cv?.parentElement;
    const name = stage?.querySelector<HTMLElement>('h1');
    const photo = stage?.querySelector<HTMLElement>('.hero__photo');
    const img = photo?.querySelector('img');
    if (!cv || !ctx || !stage || !name || !photo || !img) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ascii = document.createElement('canvas'); // version en caractères, calculée à chaque redimensionnement
    let w = 0;
    let h = 0;
    let pad = 0; // marge au-dessus : les majuscules dépassent du cadre du titre
    let x = 0; // limite entre les caractères et la page
    let start = 0; // début du passage automatique en cours
    let raf = 0;
    let timer = 0;
    let alive = true;

    const layer = () => {
      const c = document.createElement('canvas');
      c.width = ascii.width;
      c.height = ascii.height;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      g.scale(ascii.width / w, ascii.height / (h + pad));
      g.translate(0, pad);
      return [c, g] as const;
    };

    // Écrit le nom aux mêmes endroits que le titre (offset* ignore les animations d'entrée).
    const writeName = (g: CanvasRenderingContext2D, paint: 'fillText' | 'strokeText') => {
      const css = getComputedStyle(name);
      g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      g.letterSpacing = css.letterSpacing === 'normal' ? '0px' : css.letterSpacing;
      g.textBaseline = 'alphabetic';
      for (const span of name.querySelectorAll('span')) {
        const value = (span.textContent ?? '').toUpperCase();
        const right = getComputedStyle(span).textAlign === 'right';
        g.textAlign = right ? 'right' : 'left';
        const px = name.offsetLeft + span.offsetLeft + (right ? span.offsetWidth : 0);
        // un repère vide en fin de ligne donne la vraie ligne de base du titre
        const probe = document.createElement('i');
        probe.style.display = 'inline-block';
        span.append(probe);
        // pendant l'animation d'arrivée, la ligne (transformée) devient le parent de référence du repère
        const baseline = probe.offsetParent === span ? probe.offsetTop : probe.offsetTop - span.offsetTop;
        const py = name.offsetTop + span.offsetTop + baseline;
        probe.remove();
        g[paint](value, px, py);
      }
    };

    // La photo en caractères, dessinée dans son cadre.
    const writePhoto = (g: CanvasRenderingContext2D) => {
      const left = photo.offsetLeft;
      const top = photo.offsetTop;
      const pw = photo.offsetWidth;
      const ph = photo.offsetHeight;
      g.fillStyle = BG;
      g.fillRect(left, top, pw, ph);
      const cols = Math.round(pw / CELL_W);
      const rows = Math.round(ph / CELL_H);
      const small = document.createElement('canvas');
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext('2d', { willReadFrequently: true })!;
      // même cadrage que l'image : object-fit: cover, object-position: 50% 30%
      const s = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
      const sw = pw / s;
      const sh = ph / s;
      sctx.drawImage(img, (img.naturalWidth - sw) * 0.5, (img.naturalHeight - sh) * 0.3, sw, sh, 0, 0, cols, rows);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      // niveaux répartis sur toute la rampe, pour que les traits du visage ressortent
      const lum = Array.from({ length: cols * rows }, (_, i) => 0.21 * data[i * 4] + 0.72 * data[i * 4 + 1] + 0.07 * data[i * 4 + 2]);
      const level: number[] = [];
      lum.map((_, i) => i)
        .sort((a, b) => lum[a] - lum[b])
        .forEach((i, rank) => (level[i] = rank / (lum.length - 1)));

      g.font = `600 ${CELL_H + 1}px ui-monospace, Consolas, monospace`;
      g.letterSpacing = '0px';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      level.forEach((v, i) => {
        const r = data[i * 4] * 1.15 + 35;
        const gr = data[i * 4 + 1] * 1.15 + 35;
        const b = data[i * 4 + 2] * 1.15 + 35;
        g.fillStyle = `rgba(${r | 0}, ${gr | 0}, ${b | 0}, ${(0.45 + 0.55 * v).toFixed(2)})`;
        g.fillText(RAMP[Math.round(v * (RAMP.length - 1))], left + (((i % cols) + 0.5) * pw) / cols, top + ((Math.floor(i / cols) + 0.5) * ph) / rows);
      });
    };

    const build = () => {
      w = stage.clientWidth;
      h = Math.max(name.offsetTop + name.offsetHeight, photo.offsetTop + photo.offsetHeight);
      if (!w || !h || !img.naturalWidth) return;
      pad = Math.ceil(parseFloat(getComputedStyle(name).fontSize) * 0.25);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = ascii.width = Math.round(w * dpr);
      cv.height = ascii.height = Math.round((h + pad) * dpr);
      cv.style.height = `${h + pad}px`;
      cv.style.top = `${-pad}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, pad * dpr);
      const actx = ascii.getContext('2d')!;
      actx.setTransform(dpr, 0, 0, dpr, 0, pad * dpr);

      // 1. un cache aux formes des lettres, qui masque le titre plein
      actx.fillStyle = actx.strokeStyle = BG;
      actx.lineWidth = 3;
      writeName(actx, 'fillText');
      writeName(actx, 'strokeText');

      // 2. une trame de caractères, découpée à la forme des lettres
      const [code, cctx] = layer();
      cctx.font = `700 ${CELL_H + 1}px ui-monospace, Consolas, monospace`;
      cctx.textBaseline = 'top';
      cctx.fillStyle = TEXT;
      for (let py = -pad, i = 0; py < h; py += CELL_H)
        for (let px = 0; px < w; px += CELL_W, i++) cctx.fillText(CODE[(i * 7 + (i % 11)) % CODE.length], px, py);
      const [mask, mctx] = layer();
      writeName(mctx, 'fillText');
      cctx.globalCompositeOperation = 'destination-in';
      cctx.drawImage(mask, 0, -pad, w, h + pad);
      actx.drawImage(code, 0, -pad, w, h + pad);

      // 3. la photo, puis le contour ocre du nom par-dessus, comme dans la page
      writePhoto(actx);
      actx.save();
      actx.beginPath();
      actx.rect(photo.offsetLeft, photo.offsetTop, photo.offsetWidth, photo.offsetHeight);
      actx.clip();
      actx.strokeStyle = ACCENT;
      actx.lineWidth = 1.5;
      writeName(actx, 'strokeText');
      actx.restore();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, -pad, w, h + pad);
      if (x < 0.5) return;
      const k = ascii.width / w;
      ctx.drawImage(ascii, 0, 0, x * k, ascii.height, 0, -pad, x, h + pad);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!start) start = now;
      const p = Math.min(1, (now - start) / SWEEP);
      // aller-retour adouci : 0 → bord droit → 0
      x = ((1 - Math.cos(p * Math.PI * 2)) / 2) * (w + 2);
      draw();
      if (p < 1) kick();
      else schedule(PAUSE);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      if (still) return; // « réduire les animations » : pas de balayage
      timer = window.setTimeout(() => {
        start = 0;
        kick();
      }, delay);
    };

    // il faut la photo et la police du titre avant de dessiner
    Promise.all([img.decode(), document.fonts.ready]).then(() => {
      if (!alive) return;
      build();
      schedule(FIRST);
    });
    window.addEventListener('resize', build);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', build);
    };
  }, []);

  return <canvas ref={ref} className="hero__scan" aria-hidden="true" />;
}
