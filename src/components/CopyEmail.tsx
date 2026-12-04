import { useEffect, useState } from 'react';
import { cv } from '../data/cv';
import { Icon } from './Icon';

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cv.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${cv.email}`;
    }
  };

  return (
    <button type="button" className="btn" onClick={copy} aria-live="polite">
      <Icon name={copied ? 'check' : 'copy'} /> {copied ? 'Adresse copiée' : 'Copier l’adresse'}
    </button>
  );
}
