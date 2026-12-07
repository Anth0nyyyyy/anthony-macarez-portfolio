import { cv } from '../data/cv';
import { Icon } from '../components/Icon';
import { LocalTime } from '../components/LocalTime';
import { NameScan } from '../components/NameScan';
import { idx } from '../hooks/useMotion';
import { cvPdf, fullName } from '../lib/format';

export function Hero() {
  return (
    <section id="accueil" className="hero">
      <div className="container hero__inner">
        {/* Le nom passe derrière la photo ; sa copie en contour (hero__ghost) reste visible par-dessus. */}
        <div className="hero__stage">
          <h1 className="hero__name">
            <span>{cv.firstName}</span>
            <span>{cv.lastName}</span>
          </h1>
          <div className="hero__photo">
            <img src="./photo.jpg" alt={`Portrait de ${fullName}`} width={400} height={400} />
          </div>
          <p className="hero__name hero__ghost" aria-hidden="true">
            <span>{cv.firstName}</span>
            <span>{cv.lastName}</span>
          </p>
          <NameScan />

          <div className="hero__body">
            <p className="hero__role">{cv.title}</p>
            <p className="hero__intro">{cv.intro}</p>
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
            <p className="hero__where">
              <Icon name="pin" />
              <span>
                {cv.location}
                <LocalTime />
              </span>
            </p>
          </div>
        </div>

        <h2 className="sr-only">En ce moment</h2>
        <ul className="hero__now">
          {cv.now.map((n, i) => (
            <li key={n.label} style={idx(i)}>
              <span className="hero__now-label">{n.label}</span>
              {n.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
