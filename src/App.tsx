import { useEffect, useState, type CSSProperties } from 'react';
import { cv } from './data/cv';
import { Icon } from './Icon';
import { PrintCv } from './PrintCv';
import { DotGrid } from './DotGrid';
import { Pointer } from './Pointer';
import { ProjectPeek, shotUrl } from './ProjectPeek';
import { Intro } from './Intro';
import { Split } from './Split';
import { Throwable } from './Throwable';
import { Lines } from './Lines';
import { TimelineFilter, TimelineList, type Filter, type TimelineItem } from './Timeline';
import { useHeroFx, useKonami } from './useFun';
import { idx, useActiveSection, useReveal } from './useMotion';

const sections = [
  { id: 'projets', label: 'Projets' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'contact', label: 'Contact' },
];
// « accueil » n'a pas de lien : en haut de page, aucun lien n'est souligné.
const spiedIds = ['accueil', ...sections.map((s) => s.id)];

const fullName = `${cv.firstName} ${cv.lastName}`;
// ['a', 'b', 'c'] -> 'a, b et c'
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`);

// Expériences + formation dans la même timeline
const timeline: TimelineItem[] = [
  ...cv.experiences.map((xp) => ({ period: xp.period, title: xp.role, where: `${xp.company}, ${xp.context.toLowerCase()}`, kind: 'xp' as const })),
  ...cv.education.map((e) => ({ period: e.period, title: e.title, where: e.school, kind: 'edu' as const })),
];

// Le navigateur propose le titre de la page comme nom du PDF : on le change le temps de l'impression.
function usePrintTitle() {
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

// Heure locale à Mouscron, mise à jour chaque minute.
const brusselsTime = () =>
  new Intl.DateTimeFormat('fr-BE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' }).format(new Date()).replace(':', ' h ');

function LocalTime() {
  const [time, setTime] = useState(brusselsTime);
  useEffect(() => {
    const t = window.setInterval(() => setTime(brusselsTime()), 15000);
    return () => window.clearInterval(t);
  }, []);
  return <span className="hero__time">, il est {time}</span>;
}

function CopyEmail() {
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

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  usePrintTitle();
  useReveal();
  useHeroFx();
  const [cheat, setCheat] = useState(0);
  const [tlFilter, setTlFilter] = useState<Filter>('all');
  useKonami(() => setCheat(Date.now()));
  useEffect(() => {
    if (!cheat) return;
    const t = window.setTimeout(() => setCheat(0), 3200);
    return () => window.clearTimeout(t);
  }, [cheat]);
  // Rang de chaque compétence « principale » : elles s'allument l'une après l'autre.
  let mainRank = 0;
  const active = useActiveSection(spiedIds);
  // Le CV téléchargeable est le PDF de public/ ; Ctrl+P imprime toujours la version de PrintCv.
  const cvPdf = './cv-anthony-macarez.pdf';

  return (
    <>
      <Intro />
      <div className="screen">
        <DotGrid />
        <Pointer />
        <ProjectPeek />
        <a className="skip-link" href="#projets">Aller au contenu</a>

        <header className="nav">
          <div className="container nav__inner">
            <a className="nav__brand" href="#top">
              <Split text={fullName} />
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

        <main id="top">
          <section id="accueil" className="hero">
            <p className="hero__word" aria-hidden="true">
              Portfolio
            </p>
            <div className="container hero__grid">
              <div className="hero__photo">
                <img src="./photo.jpg" alt={`Portrait de ${fullName}`} width={400} height={400} />
              </div>

              <div className="hero__left">
                <h1 className="hero__name">
                  <span>{cv.firstName}</span>
                  <span>{cv.lastName}</span>
                </h1>
                <p className="hero__role">{cv.title}</p>
                <p className="hero__intro">
                  <Lines text={cv.intro} />
                </p>
                <div className="hero__actions">
                  <a className="btn btn--primary" href={`mailto:${cv.email}`}>
                    <Icon name="mail" /> Écrire un mail
                  </a>
                  <a className="btn" href={cvPdf} download="CV Anthony Macarez.pdf">
                    <Icon name="download" /> Télécharger le CV
                  </a>
                  {cv.liveSite && (
                    <a className="btn" href={cv.liveSite} target="_blank" rel="noreferrer">
                      <Icon name="globe" /> Voir le site en ligne
                    </a>
                  )}
                </div>
              </div>

              <div className="hero__right">
                <h2 className="hero__now-title">
                  <span className="live" aria-hidden="true" /> En ce moment
                </h2>
                <ul className="hero__now">
                  {cv.now.map((n, i) => (
                    <li key={n} style={idx(i)}>{n}</li>
                  ))}
                </ul>
                <p className="hero__where">
                  <Icon name="pin" />
                  <span>
                    {cv.location}
                    <LocalTime />
                  </span>
                </p>
              </div>
            </div>
          </section>

          <section id="projets" className="block container">
            <header className="block__head" data-reveal>
              <h2>
                <Split text="Quatre projets, tous en production" />
              </h2>
              <p>
                <Lines text="Deux pendant mon stage chez Wappli, deux pour le HC Mouscron, où je suis développeur bénévole." />
              </p>
            </header>

            {cv.experiences.map((xp) => (
              <article key={xp.company} className="client" data-reveal>
                <div className="client__head">
                  <h3>{xp.company}</h3>
                  <p>
                    {xp.role}, {xp.context.toLowerCase()}
                  </p>
                  <p className="client__period">{xp.period}</p>
                  <p className="client__stack">Avec {list(xp.stack)}.</p>
                </div>
                <ul className="client__works">
                  {xp.projects.map((p, i) => (
                    <li key={p.name} className="work" style={idx(i)} data-shot={shotUrl(p.shot) ? p.shot : undefined}>
                      <h4>{p.name}</h4>
                      <div>
                        <p className="work__pitch">{p.pitch}</p>
                        {p.points.map((pt) => (
                          <p key={pt}>{pt}</p>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </section>

          <section id="parcours" className="block container">
            <header className="block__head" data-reveal>
              <h2>
                <Split text="Parcours et compétences" />
              </h2>
              <TimelineFilter items={timeline} value={tlFilter} onChange={setTlFilter} />
            </header>
            <div className="cv-grid">
              <TimelineList items={timeline} filter={tlFilter} />

              <div className="skills" data-reveal>
                {cv.skills.map((g) => (
                  <div key={g.label} className="skills__group">
                    <h3>{g.label}</h3>
                    <p>
                      {g.items.map((s, i) => (
                        <span key={s.name} className={s.highlight ? 'is-main' : undefined} style={s.highlight ? ({ '--k': mainRank++ } as CSSProperties) : undefined}>
                          {s.name}
                          {i < g.items.length - 1 && ', '}
                        </span>
                      ))}
                    </p>
                  </div>
                ))}
                <div className="skills__group">
                  <h3>Langues</h3>
                  <p className="is-main-text">{cv.languages.map((l) => `${l.name} (${l.level})`).join(', ')}</p>
                </div>
                <p className="skills__note">En blanc, ce que j’utilise tous les jours.</p>
              </div>
            </div>
          </section>
        </main>

        <section id="contact" className="contact">
          <div className="container">
            <h2 className="contact__title" data-reveal>
              <span style={idx(0)}>
                <Split text="Un stage," />
              </span>
              <span style={idx(1)}>
                <Split text="un poste," />
              </span>
              <span style={idx(2)}>
                <Split text="un projet" />
                &nbsp;<Throwable className="qmark">?</Throwable>
              </span>
            </h2>
            <div className="contact__grid" data-reveal>
              <div>
                <a className="contact__email" href={`mailto:${cv.email}`}>
                  {cv.email}
                </a>
                <p className="contact__text">{cv.contactLine}</p>
                <div className="contact__actions">
                  <CopyEmail />
                  <a className="btn" href={cv.linkedin} target="_blank" rel="noreferrer">
                    <Icon name="linkedin" /> LinkedIn
                  </a>
                  <a className="btn" href={cv.github} target="_blank" rel="noreferrer">
                    <Icon name="github" /> GitHub
                  </a>
                </div>
              </div>
              <div className="contact__looking">
                <h3>Ce que je cherche</h3>
                <p>
                  <Lines text={cv.lookingFor} />
                </p>
              </div>
            </div>
          </div>
          <footer className="container footer">
            <span>
              © {new Date().getFullYear()} {fullName}
            </span>
            <a className="link-btn" href={cvPdf} target="_blank" rel="noreferrer">
              <Icon name="printer" /> Voir le CV en PDF
            </a>
          </footer>
        </section>
      </div>

      {cheat > 0 && (
        <p key={cheat} className="toast" role="status">
          <Icon name="gamepad" size={18} /> Code Konami activé : +30 vies.
        </p>
      )}

      <PrintCv />
    </>
  );
}
