import { cv } from '../data/cv';
import { Court } from './Court';
import { Terminal } from './Terminal';
import { idx } from '../useMotion';
import { Icon } from '../Icon';
import { Split } from '../Split';
import { replay } from '../useFun';

// Légende d'un cadre : la phrase d'accroche, puis les faits en liste.
function Caption({ lead, facts }: { lead: string; facts: string[] }) {
  return (
    <figcaption>
      <p className="world__lead">{lead}</p>
      <ul className="world__facts">
        {facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </figcaption>
  );
}

// Bouton « Rejouer » : relance l'animation de la scène qui le contient.
function Replay({ what }: { what: string }) {
  return (
    <button type="button" className="world__replay" aria-label={`Rejouer l'animation : ${what}`} onClick={(e) => replay(e.currentTarget.closest<HTMLElement>('.world__frame'))}>
      <Icon name="replay" size={14} /> Rejouer
    </button>
  );
}

// Disposition en Y : code et terrain sur 2 colonnes, le jeu en dessous entre les 2 branches SVG.
// Sous 960px, le Y est masqué et .worlds__row devient une rangée qu'on fait défiler au doigt.
export function Worlds() {
  const fullName = `${cv.firstName} ${cv.lastName}`;

  return (
    <section id="univers" className="worlds container" aria-labelledby="worlds-title">
      <h2 id="worlds-title" className="worlds__title" data-reveal>
        <Split text="Code, terrain, manette" />
      </h2>

      <div className="worlds__row">
        <div className="worlds__top">
          <figure className="world world--code" data-reveal>
            <div className="world__frame">
              <Terminal />
              <Replay what="terminal" />
            </div>
            <Caption {...cv.worlds.code} />
            <h3 className="world__name">Code</h3>
          </figure>
  
          <span className="worlds__stem" aria-hidden="true" data-reveal />
  
          <figure className="world world--terrain" data-reveal>
            <div className="world__frame">
              <Court photo="./photo.jpg" name={fullName} />
              <Replay what="tir au but" />
            </div>
            <Caption {...cv.worlds.terrain} />
            <h3 className="world__name">Terrain</h3>
          </figure>
        </div>
  
        <div className="worlds__bottom" data-reveal>
          <svg className="worlds__arms" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 50 0 C 34 3, 12 40, 0 100" />
            <path d="M 50 0 C 66 3, 88 40, 100 100" />
          </svg>
          <span className="worlds__node" aria-hidden="true" />
  
          <figure className="world world--game">
            <h3 className="world__name">Manette</h3>
            <div className="world__frame road">
              <ol className="road__steps">
                {cv.gameRoad.map((s, i) => (
                  <li key={s.title} className={i === 0 ? 'road__step is-current' : 'road__step'} style={idx(i)}>
                    <span className="road__dot" aria-hidden="true" />
                    <p className="road__when">{s.when}</p>
                    <p className="road__title">{s.title}</p>
                    <p className="road__detail">{s.detail}</p>
                  </li>
                ))}
              </ol>
              <Replay what="route du jeu" />
            </div>
            <Caption {...cv.worlds.game} />
          </figure>
        </div>
      </div>
    </section>
  );
}
