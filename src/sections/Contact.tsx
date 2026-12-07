import { cv } from '../data/cv';
import { CopyEmail } from '../components/CopyEmail';
import { Icon } from '../components/Icon';
import { Throwable } from '../components/Throwable';
import { idx } from '../hooks/useMotion';
import { cvPdf, fullName } from '../lib/format';

export function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="container">
        <h2 className="contact__title" data-reveal>
          <span style={idx(0)}>Un stage,</span>
          <span style={idx(1)}>un poste,</span>
          <span style={idx(2)}>
            un projet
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
            <p>{cv.lookingFor}</p>
          </div>
        </div>
      </div>
      <footer className="container footer">
        <span>
          © {new Date().getFullYear()} {fullName}
        </span>
        <a className="link-btn" href="./mentions-legales.html">Mentions légales</a>
        <a className="link-btn" href="./confidentialite.html">Confidentialité</a>
        <a className="link-btn" href={cvPdf} target="_blank" rel="noreferrer">
          <Icon name="printer" /> Voir le CV en PDF
        </a>
      </footer>
    </section>
  );
}
