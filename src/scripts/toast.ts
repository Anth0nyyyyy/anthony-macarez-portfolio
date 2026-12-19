// Message affiché quelques secondes en bas de l'écran (.toast dans components.css).
// Chaque source a son message : un nouveau remplace l'ancien et relance l'animation.
const DURATION = 3200;

export function toaster() {
  let el: HTMLElement | null = null;
  let timer = 0;
  return (content: string | DocumentFragment) => {
    el?.remove();
    clearTimeout(timer);
    el = document.createElement('p');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.append(content);
    document.body.append(el);
    timer = window.setTimeout(() => {
      el?.remove();
      el = null;
    }, DURATION);
  };
}
