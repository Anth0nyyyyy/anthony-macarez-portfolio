// Animations à l'apparition : chaque élément [data-reveal] reçoit .is-in la première fois qu'il entre à l'écran.
// La classe .motion est posée sur <html> par le layout, avant l'affichage (rien sans « réduire les animations »).
export function initReveal() {
  if (!document.documentElement.classList.contains('motion')) return;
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
}
