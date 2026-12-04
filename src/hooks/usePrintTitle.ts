import { useEffect } from 'react';
import { fullName } from '../lib/format';

// Le navigateur propose le titre de la page comme nom du PDF : on le change le temps de l'impression.
export function usePrintTitle() {
  useEffect(() => {
    const original = document.title;
    const before = () => (document.title = `CV ${fullName}`);
    const after = () => (document.title = original);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
}
