import { useEffect, useState } from 'react';
import { useKonami } from '../hooks/useKonami';
import { Icon } from './Icon';

// Message affiché quelques secondes quand on tape le code Konami.
export function KonamiToast() {
  const [cheat, setCheat] = useState(0);
  useKonami(() => setCheat(Date.now()));
  useEffect(() => {
    if (!cheat) return;
    const t = window.setTimeout(() => setCheat(0), 3200);
    return () => window.clearTimeout(t);
  }, [cheat]);

  if (!cheat) return null;
  return (
    <p key={cheat} className="toast" role="status">
      <Icon name="gamepad" size={18} /> Code Konami activé : +30 vies.
    </p>
  );
}
