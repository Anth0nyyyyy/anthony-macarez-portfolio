import { useLayoutEffect, useRef } from 'react';
import { idx } from '../hooks/useMotion';
import { LinkedText } from './LinkedText';

// detail : projets ou matières, en petit ; note : phrase personnelle, en citation.
export type TimelineItem = { period: string; title: string; where: string; detail?: string; note?: string; kind: 'xp' | 'edu' };
type Filter = 'all' | TimelineItem['kind'];

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'xp', label: 'Expériences' },
  { id: 'edu', label: 'Formation' },
];

// Parcours filtrable, en deux morceaux qui partagent l'état gardé par App :
// - TimelineFilter (dans l'en-tête de la section) : une barre rouge glisse sous le filtre choisi ;
// - TimelineList : les lignes écartées se replient en douceur, les autres remontent à leur place.
export type { Filter };

export function TimelineFilter({ items, value, onChange }: { items: TimelineItem[]; value: Filter; onChange: (f: Filter) => void }) {
  const bar = useRef<HTMLSpanElement>(null);
  const group = useRef<HTMLDivElement>(null);

  // Place la barre sous le bouton actif (et la recale si la largeur change).
  useLayoutEffect(() => {
    const place = () => {
      const btn = group.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!btn || !bar.current) return;
      bar.current.style.translate = `${btn.offsetLeft}px 0`;
      bar.current.style.width = `${btn.offsetWidth}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    if (group.current) ro.observe(group.current);
    return () => ro.disconnect();
  }, [value]);

  const count = (f: Filter) => (f === 'all' ? items.length : items.filter((t) => t.kind === f).length);

  return (
    <div ref={group} className="filter" role="group" aria-label="Filtrer le parcours">
      {FILTERS.map((f) => (
        <button key={f.id} type="button" className="filter__btn" aria-pressed={value === f.id} onClick={() => onChange(f.id)}>
          {f.label} <span className="filter__count">{count(f.id)}</span>
        </button>
      ))}
      <span ref={bar} className="filter__bar" aria-hidden="true" />
    </div>
  );
}

export function TimelineList({ items, filter }: { items: TimelineItem[]; filter: Filter }) {
  return (
    <ol className="timeline" aria-label="Parcours" data-reveal>
      {items.map((t, i) => {
        const out = filter !== 'all' && t.kind !== filter;
        return (
          <li key={t.title} className={`timeline__item${out ? ' is-out' : ''}`} style={idx(i)} aria-hidden={out || undefined}>
            <div className="timeline__clip">
              <div className="timeline__row">
                <span className="timeline__period">{t.period}</span>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.where}</p>
                  {t.detail && <p className="timeline__detail">{t.detail}</p>}
                  {t.note && (
                    <blockquote className="timeline__note">
                      <LinkedText text={t.note} />
                    </blockquote>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
