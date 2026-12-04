import qrcode from 'qrcode-generator';
import { cv, type Experience } from '../data/cv';
import { Icon } from './Icon';
import { LinkedText } from './LinkedText';

// Version A4 du CV, fond sombre : cachée à l'écran, affichée seulement à l'impression (@media print dans styles.css).

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// Le QR code mène au site en production s'il est renseigné, sinon au portfolio.
const qrTarget = cv.liveSite || cv.portfolio;

// QR code en SVG : un carré par module foncé, 4 modules de marge blanche autour.
function Qr({ text }: { text: string }) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  }
  return (
    <svg className="cv__qr" viewBox={`-4 -4 ${n + 8} ${n + 8}`} shapeRendering="crispEdges" aria-hidden="true">
      <rect x={-4} y={-4} width={n + 8} height={n + 8} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}

export function PrintCv() {
  const taglineAccent = cv.tagline.slice(0, cv.taglineAccent);
  const tagline = cv.tagline.slice(cv.taglineAccent);

  return (
    <article className="cv">
      <header className="cv__head">
        <div>
          <h1 className="cv__name">
            {cv.firstName} <span>{cv.lastName}</span>
          </h1>
          <p className="cv__title">{cv.title}</p>
          <p className="cv__tagline">
            {'< '}
            <span>{taglineAccent.join(' · ')}</span> · {tagline.join(' · ')}
            {' />'}
          </p>
          <span className="cv__bar" />
          <div className="cv__contact">
            <ul>
              <li><Icon name="pin" /> {cv.location}</li>
              <li><Icon name="phone" /> {cv.phone}</li>
              <li><Icon name="mail" /> {cv.email}</li>
            </ul>
            <ul>
              <li><Icon name="github" /> {host(cv.github)}</li>
              <li><Icon name="linkedin" /> {host(cv.linkedin)}</li>
              <li><Icon name="car" /> {cv.license}</li>
            </ul>
          </div>
        </div>

        <div className="cv__qrcard">
          <Qr text={qrTarget} />
          <p className="cv__qrlabel">Scannez pour plus de détails</p>
          <p className="cv__qrsub">React · TypeScript</p>
        </div>
      </header>

      <div className="cv__cols">
        <aside className="cv__side">
          <img className="cv__photo" src="./photo.jpg" alt="" />

          <section className="cv__block">
            <h2><Icon name="user" /> Profil</h2>
            <p className="cv__profile">
              {cv.about} Je cherche {lowerFirst(cv.lookingFor)}
            </p>
          </section>

          <section className="cv__block">
            <h2><Icon name="code" /> Compétences</h2>
            {cv.skills.map((g) => (
              <div key={g.label} className="cv__skills">
                <h3>{g.label}</h3>
                <ul className="cv__pills">
                  {g.items.map((s) => (
                    <li key={s.name} className={s.highlight ? 'is-main' : undefined}>{s.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="cv__block">
            <h2><Icon name="globe" /> Langues</h2>
            <ul className="cv__langs">
              {cv.languages.map((l) => (
                <li key={l.name}>
                  <span>{l.name} · {l.short}</span>
                  <span className="cv__meter"><span style={{ width: `${l.bar * 100}%` }} /></span>
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <div className="cv__main">
          <section className="cv__block">
            <h2><Icon name="briefcase" /> Expérience &amp; projets</h2>
            {cv.experiences.map((xp) => (
              <div key={xp.company} className="cv__xp">
                <div className="cv__line">
                  <h3>{xp.role}</h3>
                  <span className="cv__date">{xp.period}</span>
                </div>
                <p className="cv__where">{xp.company} · {xp.context.toLowerCase()}</p>
                {xp.projects.map((p: Experience['projects'][number]) => (
                  <div key={p.name} className="cv__project">
                    <h4>
                      {p.name}
                      {p.context && <span> · {p.context}</span>}
                    </h4>
                    <ul className="cv__bullets">
                      {p.points.map((pt) => <li key={pt}><LinkedText text={pt} /></li>)}
                    </ul>
                  </div>
                ))}
                <p className="cv__stack">{xp.stack.join(' · ')}</p>
              </div>
            ))}
          </section>

          <section className="cv__block">
            <h2><Icon name="cap" /> Formation</h2>
            {cv.education.map((e) => (
              <div key={e.title} className="cv__edu">
                <div className="cv__line">
                  <h3>{e.title}</h3>
                  <span className="cv__date">{e.period}</span>
                </div>
                <p className="cv__where">
                  {e.school}
                  {e.detail && ` · ${e.detail.toLowerCase()}`}
                </p>
              </div>
            ))}
          </section>

          <section className="cv__block">
            <h2><Icon name="heart" /> Centres d’intérêt</h2>
            <ul className="cv__interests">
              {cv.interests.map((i) => (
                <li key={i.name}>
                  <Icon name={i.name === 'Handball' ? 'ball' : 'gamepad'} size={22} />
                  <div>
                    <b>{i.name}</b>
                    <p>{capitalize(i.detail)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
