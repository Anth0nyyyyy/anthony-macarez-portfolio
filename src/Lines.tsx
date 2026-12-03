import { Fragment, useLayoutEffect, useRef, type CSSProperties } from 'react';

// Paragraphe dont les mots montent ligne après ligne.
// Chaque mot reçoit --l (sa ligne) et --w (son rang dans la ligne) ; le CSS en tire le délai.
// Les lignes sont recalculées quand la largeur change (redimensionnement, polices chargées).
export function Lines({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;

    const measure = () => {
      let line = -1;
      let top = -Infinity;
      let w = 0;
      for (const el of box.children) {
        const word = el as HTMLElement;
        if (word.offsetTop > top + 2) {
          line++;
          top = word.offsetTop;
          w = 0;
        }
        word.style.setProperty('--l', String(line));
        word.style.setProperty('--w', String(w++));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => ro.disconnect();
  }, [text]);

  return (
    <span ref={ref} className="lines">
      {/* l'espace reste hors du mot : dans un inline-block, il serait avalé en fin de mot */}
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="lines__w" style={{ '--w': i } as CSSProperties}>
            {word}
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </span>
  );
}
