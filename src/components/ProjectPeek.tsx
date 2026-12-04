import { useEffect, useRef, useState } from 'react';

// Aperçu des projets : au survol d'un projet (élément [data-shot]), sa capture suit la souris
// avec un peu de retard et s'incline dans le sens du mouvement. Seulement avec une souris ;
// sans animation (prefers-reduced-motion), elle suit sans traîner ni pencher.
//
// Les captures vivent dans src/assets/projets/<shot>.(webp|png|jpg) : une capture déposée là
// avec le bon nom active l'aperçu du projet, sans autre changement.
const files = import.meta.glob<string>('../assets/projets/*.{webp,png,jpg,jpeg}', { eager: true, import: 'default' });
const shots: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) shots[path.replace(/^.*\/|\.\w+$/g, '')] = url;

export const shotUrl = (name?: string) => (name ? shots[name] : undefined);

const GAP = 32; // écart entre la souris et l'aperçu
const EASE = 0.14; // part de l'écart rattrapée à chaque image
const TILT = 0.06; // degrés d'inclinaison par pixel de retard…
const TILT_MAX = 9; // …plafonnés

export function ProjectPeek() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    setEnabled(Object.keys(shots).length > 0 && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let shown = false;
    let current: string | null = null;

    const frame = () => {
      const k = still ? 1 : EASE;
      x += (tx - x) * k;
      y += (ty - y) * k;
      const clamp = (v: number) => Math.max(-TILT_MAX, Math.min(TILT_MAX, v));
      const rz = still ? 0 : clamp((tx - x) * TILT);
      const rx = still ? 0 : clamp(-(ty - y) * TILT * 0.6);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(900px) rotateX(${rx.toFixed(2)}deg) rotate(${rz.toFixed(2)}deg)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(frame) : 0;
    };

    // Coin haut-gauche visé : à droite de la souris, ou à gauche s'il n'y a pas la place.
    const aim = (cx: number, cy: number) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      tx = cx + GAP + w > window.innerWidth - 16 ? cx - GAP - w : cx + GAP;
      ty = Math.min(Math.max(cy - h / 2, 16), window.innerHeight - h - 16);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const host = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-shot]') : null;
      const name = host?.dataset.shot ?? null;
      if (name !== current) {
        current = name;
        setActive(name);
      }
      if (!name) {
        shown = false;
        return;
      }
      aim(e.clientX, e.clientY);
      // Première apparition : l'aperçu naît sous la souris au lieu de traverser l'écran.
      if (!shown) {
        x = tx;
        y = ty;
        shown = true;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const hide = () => {
      current = null;
      shown = false;
      setActive(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', hide, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ref} className={`peek${active ? ' is-on' : ''}`} aria-hidden="true">
      {Object.entries(shots).map(([name, url]) => (
        <img key={name} src={url} alt="" className={name === active ? 'is-active' : undefined} decoding="async" />
      ))}
    </div>
  );
}
