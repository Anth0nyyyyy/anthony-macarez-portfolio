import { useEffect, useRef, type ReactNode } from 'react';

// Élément qu'on attrape à la souris ou au doigt et qu'on lance : il part avec la vitesse du geste,
// puis un ressort le ramène à sa place en rebondissant, en tournant un peu selon sa vitesse.
// Le mouvement passe par les propriétés `translate` et `rotate`, pour ne pas gêner l'animation
// d'apparition (qui utilise `transform`). Rien ne bouge avec « réduire les animations ».
const STIFFNESS = 70; // raideur du ressort
const DAMPING = 6; // amortissement : plus bas = plus de rebonds
const DRAG = 0.85; // pendant la prise, l'élément suit 85 % du geste (léger effet élastique)
const SPIN = 0.018; // degrés de rotation par px/s de vitesse horizontale
const MAX_SPIN = 28;

export function Throwable({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.add('is-throwable');

    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let held = false;
    let sx = 0;
    let sy = 0;
    let last = 0;
    let raf = 0;
    // Derniers points du geste, pour estimer la vitesse au lâcher.
    let trail: { x: number; y: number; t: number }[] = [];

    const paint = () => {
      const spin = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, vx * SPIN));
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      el.style.rotate = `${spin.toFixed(1)}deg`;
    };

    const spring = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      vx += (-STIFFNESS * x - DAMPING * vx) * dt;
      vy += (-STIFFNESS * y - DAMPING * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      if (Math.abs(x) + Math.abs(y) < 0.2 && Math.abs(vx) + Math.abs(vy) < 4) {
        x = y = vx = vy = 0;
        paint();
        el.style.removeProperty('translate');
        el.style.removeProperty('rotate');
        raf = 0;
        return;
      }
      paint();
      raf = requestAnimationFrame(spring);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      held = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-held');
      sx = e.clientX - x / DRAG;
      sy = e.clientY - y / DRAG;
      trail = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    };
    const onMove = (e: PointerEvent) => {
      if (!held) return;
      const now = performance.now();
      trail.push({ x: e.clientX, y: e.clientY, t: now });
      trail = trail.filter((p) => now - p.t < 90);
      const first = trail[0];
      const span = Math.max(now - first.t, 1) / 1000;
      vx = (e.clientX - first.x) / span;
      vy = (e.clientY - first.y) / span;
      x = (e.clientX - sx) * DRAG;
      y = (e.clientY - sy) * DRAG;
      paint();
    };
    const onUp = () => {
      if (!held) return;
      held = false;
      el.classList.remove('is-held');
      // Un lâcher sans mouvement récent ne relance pas l'élément.
      if (!trail.length || performance.now() - trail[trail.length - 1].t > 90) vx = vy = 0;
      last = performance.now();
      raf = requestAnimationFrame(spring);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(raf);
      el.classList.remove('is-throwable', 'is-held');
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
