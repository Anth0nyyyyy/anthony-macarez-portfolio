import { useEffect, useState } from 'react';

// Blague : « accès à la console interdit ». Les raccourcis sont refusés deux fois, la troisième passe.
// Ce n'est pas une protection (le menu du navigateur ouvre toujours la console), et ce n'est pas le but.
const REFUS = [
  'Carton jaune : la console est interdite au public.',
  'Deux minutes d’exclusion. Insiste encore une fois, pour voir.',
  'Bon, tu es têtu. Refais le raccourci et entre, on recrute des gens comme toi.',
];

const isConsoleKey = (e: KeyboardEvent) => {
  const k = e.key.toLowerCase();
  // Windows/Linux : F12 ou Ctrl+Maj+I/J/C ; Mac : Cmd+Option+I/J/C
  return k === 'f12' || (e.ctrlKey && e.shiftKey && 'ijc'.includes(k)) || (e.metaKey && e.altKey && ['keyi', 'keyj', 'keyc'].includes(e.code.toLowerCase()));
};

// hors du composant : écrit une seule fois (React rejoue les effets en développement)
console.log('%cACCÈS INTERDIT', 'font: 800 42px sans-serif; color: #d9a548');
console.log('Tu es dans les vestiaires. Pas besoin de fouiller, tout le code est public :\nhttps://github.com/Anth0nyyyyy/anthony-macarez-portfolio\nUne question ? antho.mcrz@gmail.com');

export function ConsoleGuard() {
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let count = 0;
    const onKey = (e: KeyboardEvent) => {
      if (!isConsoleKey(e) || e.repeat || count >= REFUS.length) return;
      e.preventDefault();
      setTries(++count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!tries) return;
    const t = window.setTimeout(() => setTries(0), 3200);
    return () => window.clearTimeout(t);
  }, [tries]);

  if (!tries) return null;
  return (
    <p key={tries} className="toast" role="status">
      {REFUS[tries - 1]}
    </p>
  );
}
