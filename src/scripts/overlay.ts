// Plein écran temporaire pour les easter eggs : crée le canvas, lance l'animation, le retire à la fin.
// Une animation en cours n'est pas relancée.
type Play = (cv: HTMLCanvasElement, stop: () => void) => () => void;

export function overlay(play: Play) {
  let active = false;
  return () => {
    if (active) return;
    active = true;
    const cv = document.createElement('canvas');
    cv.className = 'hollow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv);

    let cleanup = () => {};
    let done = false;
    const stop = () => {
      if (done) return;
      done = true;
      cleanup();
      cv.remove();
      active = false;
    };
    cleanup = play(cv, stop);
  };
}

// Appelle onWord quand les dernières touches tapées forment le mot.
export function onTyped(word: string, onWord: () => void) {
  let typed = '';
  window.addEventListener('keydown', (e) => {
    typed = (typed + e.key.toLowerCase()).slice(-word.length);
    if (typed === word) onWord();
  });
}
