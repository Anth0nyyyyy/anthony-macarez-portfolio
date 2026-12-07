import { cv, type Experience } from '../data/cv';
import { LinkedText } from '../components/LinkedText';
import { shotUrl } from '../components/ProjectPeek';
import { idx } from '../hooks/useMotion';
import { list } from '../lib/format';

export function Projects() {
  return (
    <section id="projets" className="block container">
      <header className="block__head" data-reveal>
        <h2>Quatre projets, tous en production</h2>
        <p>Deux pour le HC Mouscron, où je suis développeur bénévole, deux pendant mon stage chez Wappli.</p>
      </header>

      {cv.experiences.map((xp) => (
        <article key={xp.company} className="client" data-reveal>
          <div className="client__head">
            <h3>
              <a className="client__link" href={xp.url} target="_blank" rel="noreferrer">
                {xp.company} <span aria-hidden="true">↗</span>
              </a>
            </h3>
            <p>
              {xp.role}, {xp.context.toLowerCase()}
            </p>
            <p className="client__period">{xp.period}</p>
            <p className="client__stack">Avec {list(xp.stack)}.</p>
          </div>
          <ul className="client__works">
            {xp.projects.map((p: Experience['projects'][number]) => (
              <li key={p.name} className="work" data-reveal data-shot={shotUrl(p.shot) ? p.shot : undefined}>
                <h4>{p.name}</h4>
                <div>
                  <p className="work__pitch">{p.pitch}</p>
                  {[...p.points, ...(p.details ?? [])].map((pt, i) => (
                    <p key={pt} style={idx(i + 1)}>
                      <LinkedText text={pt} />
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
