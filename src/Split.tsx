import type { CSSProperties } from 'react';

// Découpe un texte en lettres pour les animer une à une (--c = rang de la lettre).
// Les mots restent insécables ; les lecteurs d'écran lisent le texte entier, pas les lettres.
export function Split({ text }: { text: string }) {
  let c = 0;
  const words = text.split(' ');

  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="split" aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            <span className="split__w">
              {[...word].map((ch, i) => (
                <span key={i} className="split__c" style={{ '--c': c++ } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
            {w < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </>
  );
}
