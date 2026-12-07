import { useState } from 'react';
import { useActiveSection } from '../hooks/useMotion';
import { fullName } from '../lib/format';

const sections = [
  { id: 'projets', label: 'Projets' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'passions', label: 'Passions' },
  { id: 'console', label: 'Console' },
  { id: 'contact', label: 'Contact' },
];
// « accueil » n'a pas de lien : en haut de page, aucun lien n'est souligné.
const spiedIds = ['accueil', ...sections.map((s) => s.id)];

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(spiedIds);

  return (
    <header className="nav">
      <div className="container nav__inner">
        <a className="nav__brand" href="#top">
          <img src="./logo.svg" alt="" width={40} height={24} />
          {fullName}
        </a>
        <button
          className="nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-links"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className={`burger ${menuOpen ? 'is-open' : ''}`} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
        <nav id="nav-links" className={`nav__links ${menuOpen ? 'open' : ''}`} aria-label="Sections">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={active === s.id ? 'is-active' : undefined}
              aria-current={active === s.id ? 'true' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
