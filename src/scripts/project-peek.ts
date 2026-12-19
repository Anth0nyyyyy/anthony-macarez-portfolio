// Aperçu des projets : la capture suit la souris avec un peu de retard et s'incline dans le sens du mouvement.
// Sans animation (prefers-reduced-motion), elle suit sans traîner ni pencher.
const GAP = 32; // écart entre la souris et l'aperçu
const EASE = 0.14; // part de l'écart rattrapée à chaque image
const TILT = 0.06; // degrés d'inclinaison par pixel de retard…
const TILT_MAX = 9; // …plafonnés

export function initProjectPeek(el: HTMLElement) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs = [...el.querySelectorAll<HTMLImageElement>('img')];

  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let raf = 0;
  let shown = false;
  let current: string | null = null;

  const setActive = (name: string | null) => {
    el.classList.toggle('is-on', !!name);
    for (const img of imgs) img.classList.toggle('is-active', img.dataset.name === name);
  };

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
}
