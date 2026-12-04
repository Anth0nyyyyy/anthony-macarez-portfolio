import { useState, type CSSProperties } from 'react';
import { cv } from '../data/cv';
import { TimelineFilter, TimelineList, type Filter, type TimelineItem } from '../components/Timeline';

// Expériences + formation dans la même timeline
const timeline: TimelineItem[] = [
  ...cv.experiences.map((xp) => ({ period: xp.period, title: xp.role, where: `${xp.company}, ${xp.context.toLowerCase()}`, kind: 'xp' as const })),
  ...cv.education.map((e) => ({ period: e.period, title: e.title, where: e.school, kind: 'edu' as const })),
];

export function Parcours() {
  const [filter, setFilter] = useState<Filter>('all');
  // Rang de chaque compétence « principale » : elles s'allument l'une après l'autre.
  let mainRank = 0;

  return (
    <section id="parcours" className="block container">
      <header className="block__head" data-reveal>
        <h2>Parcours et compétences</h2>
        <TimelineFilter items={timeline} value={filter} onChange={setFilter} />
      </header>
      <div className="cv-grid">
        <TimelineList items={timeline} filter={filter} />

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
  );
}
