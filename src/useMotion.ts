import { useEffect, useState, type CSSProperties } from 'react';

// Rang d'un élément dans une cascade d'apparition (délai calculé en CSS avec --i).
export const idx = (i: number) => ({ '--i': i }) as CSSProperties;

// Animations à l'apparition : chaque élément [data-reveal] reçoit .is-in la première fois qu'il entre à l'écran.
// La classe .motion sur <html> active les états de départ en CSS : sans JS ou avec « réduire les animations »,
// tout reste visible et immobile.
export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    root.classList.add('motion');

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      // Seuil à 0 : un bloc plus haut que l'écran (projet sur mobile, page zoomée) n'atteindrait
      // jamais 15 % de visibilité et resterait invisible. La marge du bas suffit à retarder l'entrée.
      { rootMargin: '0px 0px -12% 0px', threshold: 0 },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      root.classList.remove('motion');
    };
  }, []);
}

// Section visible à l'écran, pour souligner le bon lien de la barre de navigation.
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      // Une bande au tiers de l'écran : la section qui la traverse est l'active.
      { rootMargin: '-35% 0px -60% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);

  return active;
}
