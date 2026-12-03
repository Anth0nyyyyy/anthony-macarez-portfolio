import { useEffect, useRef } from 'react';

// Fond : champ de points en quinconce, fixe derrière la page.
// Dessiné une fois, puis redessiné seulement quand la fenêtre change de taille.

const GAP = 28; // écart horizontal entre deux points (px)
const ROW = GAP * 0.866; // écart vertical : rangées en quinconce (triangles équilatéraux)
const SIZE = 1; // rayon d'un point (px)
const COLOR = 'rgba(238, 232, 224, 0.11)'; // --text, très atténué

export function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = COLOR;
      ctx.beginPath();
      for (let r = 0, y = ROW / 2; y < h + ROW; r++, y += ROW) {
        for (let x = r % 2 ? GAP / 2 : 0; x < w + GAP; x += GAP) {
          ctx.moveTo(x + SIZE, y);
          ctx.arc(x, y, SIZE, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}
