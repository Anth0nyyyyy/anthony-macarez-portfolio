import { cv } from './data/cv';

// CV papier : invisible à l'écran, seul élément imprimé (voir « @media print » dans styles.css).
// Une page A4, fond blanc, indépendante du thème sombre du site.

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const fullName = `${cv.firstName} ${cv.lastName}`;

export function PrintCv() {
  return (
    <article className="cv">
      <header className="cv__head">
        <img className="cv__photo" src="./photo.jpg" alt="" />
        <div>
          <h1 className="cv__name">{fullName}</h1>
          <p className="cv__title">{cv.title}</p>
        </div>
        <ul className="cv__contact">
          <li className="cv__mail">{cv.email}</li>
          <li>{cv.location}</li>
          <li>{host(cv.linkedin)}</li>
          <li>{host(cv.github)}</li>
        </ul>
      </header>

      <div className="cv__cols">
        <div className="cv__main">
          <section className="cv__block">
            <h2>Profil</h2>
            <p>{cv.about}</p>
          </section>

          <section className="cv__block">
            <h2>Expérience</h2>
            {cv.experiences.map((xp) => (
              <div key={xp.company} className="cv__xp">
                <div className="cv__line">
                  <h3>{xp.role}</h3>
                  <span className="cv__date">{xp.period}</span>
                </div>
                <p className="cv__where">
                  {xp.company}, {xp.context.toLowerCase()}
                </p>
                <ul className="cv__bullets">
                  {xp.projects.map((p) => (
                    <li key={p.name}>
                      <b>{p.name}</b>, en production. {p.points.join(' ')}
                    </li>
                  ))}
                </ul>
                <p className="cv__stack">{xp.stack.join(', ')}</p>
              </div>
            ))}
          </section>

          <section className="cv__block">
            <h2>Formation</h2>
            {cv.education.map((e) => (
              <div key={e.title} className="cv__edu">
                <div className="cv__line">
                  <h3>{e.title}</h3>
                  <span className="cv__date">{e.period}</span>
                </div>
                <p className="cv__where">
                  {e.school}
                  {e.detail && `, ${e.detail.toLowerCase()}`}
                </p>
              </div>
            ))}
          </section>
        </div>

        <aside className="cv__side">
          <section className="cv__block">
            <h2>Compétences</h2>
            {cv.skills.map((g) => (
              <div key={g.label} className="cv__skills">
                <h3>{g.label}</h3>
                <p>
                  {g.items.map((s, i) => (
                    <span key={s.name}>
                      {s.highlight ? <b>{s.name}</b> : s.name}
                      {i < g.items.length - 1 && ', '}
                    </span>
                  ))}
                </p>
              </div>
            ))}
            <p className="cv__hint">En gras : utilisé au quotidien.</p>
          </section>

          <section className="cv__block">
            <h2>Langues</h2>
            <ul className="cv__list">
              {cv.languages.map((l) => (
                <li key={l.name}>
                  <b>{l.name}</b>, {l.level}
                </li>
              ))}
            </ul>
          </section>

          <section className="cv__block">
            <h2>En dehors du code</h2>
            <ul className="cv__list">
              {cv.interests.map((i) => (
                <li key={i.name}>
                  <b>{i.name}</b> : {i.detail}.
                </li>
              ))}
            </ul>
          </section>

          <section className="cv__block">
            <h2>Ce que je cherche</h2>
            <p>{cv.lookingFor}</p>
          </section>
        </aside>
      </div>
    </article>
  );
}
